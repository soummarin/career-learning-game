"""Live check against a running app (npm run dev) and its Supabase project.

Changes the signed-in account's gold and quests, so use a throwaway account whose
email starts with "agent-test+". Needs: pip install playwright && playwright install chromium
Env: SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, TEST_EMAIL, TEST_PASSWORD
"""
import asyncio, os, re, tempfile, uuid
from playwright.async_api import async_playwright, expect
SHOTS = tempfile.mkdtemp(prefix='careerquest-check-')
async def signed_in_context(browser, **options):
 context=await browser.new_context(**options)
 page=await context.new_page()
 await page.goto('http://localhost:8080/auth',wait_until='networkidle')
 await page.fill('#auth-email',os.environ['TEST_EMAIL'])
 await page.fill('#auth-password',os.environ['TEST_PASSWORD'])
 await page.click('form button[type=submit]')
 await page.wait_for_url(lambda url: '/auth' not in url)
 await page.evaluate("localStorage.setItem('cq_tour_done_v1','1')")
 await page.close()
 return context
async def main():
 async with async_playwright() as p:
  browser=await p.chromium.launch(headless=True)
  context=await signed_in_context(browser,viewport={'width':1280,'height':1800})
  page=await context.new_page()
  try:
   await page.goto('http://localhost:8080/shop',wait_until='domcontentloaded')
   await expect(page.get_by_role('heading',name=re.compile('boutique d.or|gold shop',re.I))).to_be_visible()
   token=await page.evaluate('''() => {const key=Object.keys(localStorage).find(k=>k.startsWith('sb-')&&k.endsWith('-auth-token')); return key ? JSON.parse(localStorage.getItem(key)).access_token : null;}''')
   assert token, 'Signed-in session required'
   headers={'apikey':os.environ['SUPABASE_PUBLISHABLE_KEY'],'Authorization':'Bearer '+token}
   base=os.environ['SUPABASE_URL']+'/rest/v1/'
   async def get(path):
    r=await context.request.get(base+path,headers=headers)
    assert r.ok, 'Read failed'
    return await r.json()
   identity_response=await context.request.get(os.environ['SUPABASE_URL']+'/auth/v1/user',headers=headers)
   identity=await identity_response.json()
   assert identity_response.ok and identity.get('email','').startswith('agent-test+'), 'Run only with a temporary agent test account'
   profiles=await get('profiles?select=id,gold')
   assert len(profiles)==1, 'Only own private profile can be read'
   print('OK private profiles restricted to owner')
   rankings=await get('leaderboard_global?select=*')
   assert rankings and all('goal' not in r and 'dream_job' not in r and 'notif_prefs' not in r for r in rankings)
   print('OK rankings expose limited fields only')
   items=await get('shop_items?select=slug,price_gold,kind&active=eq.true&order=price_gold.asc')
   item=next(i for i in items if i['kind']=='boost' and i['price_gold']>0)
   price=item['price_gold']; balance=price
   seed=await context.request.patch(base+'profiles?id=eq.'+profiles[0]['id'],headers=headers,data={'gold':balance})
   assert seed.ok, 'Prepare only temporary account balance'
   before=await get('xp_events?select=id&kind=eq.shop_purchase')
   responses=await asyncio.gather(*[context.request.post(base+'rpc/purchase_shop_item',headers=headers,data={'p_slug':item['slug']}) for _ in range(balance//price+1)])
   successful=sum(r.ok for r in responses)
   assert successful==balance//price
   after=await get('profiles?select=gold')
   assert after[0]['gold']==balance-successful*price and after[0]['gold']>=0
   history=await get('xp_events?select=id&kind=eq.shop_purchase')
   assert len(history)-len(before)==successful
   print('OK simultaneous purchases cannot overspend and history is atomic')
   await page.reload(wait_until='domcontentloaded')
   await expect(page.get_by_role('button',name=str(price)+' GP',exact=True).first).to_be_disabled()
   print('OK shop reflects insufficient balance')
   await page.goto('http://localhost:8080/guilds',wait_until='domcontentloaded')
   await expect(page.get_by_role('heading',name=re.compile('guilde?s',re.I)).first).to_be_visible()
   await page.screenshot(path=os.path.join(SHOTS,'guilds.png'))
   print('OK guild page after privacy restrictions')
   title='Quest reliability check '+str(uuid.uuid4())[:8]
   response=await context.request.post(base+'quests',headers={**headers,'Prefer':'return=representation'},data={'user_id':profiles[0]['id'],'title':title,'kingdom':'frontend','tier':'I','xp_reward':100,'progress':0,'status':'active','source':'manual','order_idx':0})
   assert response.ok, 'Create only own test quest'
   quest_id=(await response.json())[0]['id']
   await page.goto('http://localhost:8080/quests',wait_until='domcontentloaded')
   card=page.get_by_role('listitem').filter(has_text=title)
   await expect(card.get_by_role('button',name=re.compile('^(Verrouillé|Locked)$'))).to_be_disabled()
   for progress in [25,50,75,100]:
    await expect(card.get_by_role('button',name=re.compile('^(Avancer|Progress)$'))).to_be_enabled()
    await card.get_by_role('button',name=re.compile('^(Avancer|Progress)$')).click()
    await expect(card.get_by_text(str(progress)+'%',exact=progress<100)).to_be_visible()
   await expect(card.get_by_role('button',name=re.compile('^(Récupérer|Claim)$'))).to_be_enabled()
   await card.get_by_role('button',name=re.compile('^(Récupérer|Claim)$')).click()
   await expect(card).to_have_count(0)
   reward_events=await get('xp_events?select=xp_delta&kind=eq.quest_complete&title=eq.'+title.replace(' ','%20'))
   assert len(reward_events)==1 and reward_events[0]['xp_delta']==100
   trophies=await get('inventory_items?select=id&source_quest_id=eq.'+quest_id)
   assert len(trophies)>=1
   progress_profile=await get('profiles?select=streak,total_xp')
   assert progress_profile[0]['streak']>=1 and progress_profile[0]['total_xp']>=100
   print('OK four progress clicks, claim, XP, streak and trophy')

  except Exception:
   print(await page.locator('body').aria_snapshot())
   await page.screenshot(path=os.path.join(SHOTS,'failure.png'))
   raise
  finally: await browser.close()
asyncio.run(main())
