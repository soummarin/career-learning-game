CREATE FUNCTION public.purchase_shop_item(p_slug text) RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
DECLARE v_user uuid := auth.uid(); v_item public.shop_items%ROWTYPE; v_gold integer;
BEGIN
IF v_user IS NULL THEN RAISE EXCEPTION 'Connexion requise'; END IF;
SELECT * INTO v_item FROM public.shop_items WHERE slug = p_slug AND active = true;
IF NOT FOUND THEN RAISE EXCEPTION 'Objet introuvable'; END IF;
SELECT gold INTO v_gold FROM public.profiles WHERE id = v_user FOR UPDATE;
IF NOT FOUND THEN RAISE EXCEPTION 'Profil introuvable'; END IF;
IF v_gold < v_item.price_gold THEN RAISE EXCEPTION 'Or insuffisant'; END IF;
UPDATE public.profiles SET gold = gold - v_item.price_gold WHERE id = v_user;
IF v_item.kind = 'boost' THEN
INSERT INTO public.inventory_items(user_id,name,rarity,icon,is_boost,is_active,effect_type,effect_value,description) VALUES (v_user,v_item.name,CASE WHEN v_item.price_gold >= 300 THEN 'epic' ELSE 'rare' END,v_item.icon,true,false,v_item.payload->>'effect_type',(v_item.payload->>'effect_value')::numeric,v_item.description);
ELSIF v_item.kind = 'title' AND v_item.payload->>'title' IS NOT NULL THEN
UPDATE public.profiles SET equipped_title = v_item.payload->>'title' WHERE id = v_user;
ELSE
INSERT INTO public.inventory_items(user_id,name,rarity,icon,description) VALUES(v_user,v_item.name,'rare',v_item.icon,v_item.description);
END IF;
INSERT INTO public.xp_events(user_id,kind,title,xp_delta,gold_delta,meta) VALUES(v_user,'shop_purchase','Acheté : ' || v_item.name,0,-v_item.price_gold,jsonb_build_object('slug',v_item.slug,'kind',v_item.kind));
INSERT INTO public.notifications(user_id,type,title,body,icon,link) VALUES(v_user,'shop',v_item.name || ' acquis',v_item.description,v_item.icon,'/inventory');
RETURN jsonb_build_object('ok',true);
END; $$;
REVOKE ALL ON FUNCTION public.purchase_shop_item(text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.purchase_shop_item(text) TO authenticated;