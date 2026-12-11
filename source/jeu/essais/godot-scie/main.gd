# Essai Godot : la scie. Même scène que essais/web-scie.html, pour comparer.
# Tourner la lame (poignée ou − / +), glisser le long de la lame pour couper,
# puis les 2 angles arrivent un par un (caméra sur le coin), 45° = juste.
extends Node2D

const PV := Vector2(180, 325)   # pivot de la lame, au milieu de la planche
const YT := 280.0
const YB := 370.0
const XL := 14.0
const XR := 346.0
const LB := 150.0               # demi-longueur de la lame
const GOAL := 45

const WOOD := Color("#DDB07A")
const WOOD_D := Color("#B98650")
const INK := Color("#2B2A33")
const BLUE := Color("#2E6FD8")
const ORANGE := Color("#E07A1F")
const GREEN := Color("#2F8F4E")
const PAPER := Color("#FFFCF5")

var a := 90
var state := "set"              # set, ready, cut, done
var drag := ""
var drag_start := Vector2.ZERO
var cut_prog := 0.0
var cut_a := 0
var verdict := ""
var hint := "Tourne la lame jusqu'à 45°"
var piece_off := Vector2.ZERO
var show_a := 0.0
var show_b := 0.0
var show_sum := 0.0
var flash := 0.0
var t := 0.0
var touched := false

var font: FontFile
var bold: FontVariation
var cam: Camera2D
var hud: Node2D
var dust: CPUParticles2D
var snd_saw: AudioStreamPlayer
var snd_clac: AudioStreamPlayer
var grain := []

func _ready() -> void:
	font = load("res://lexend.woff2")
	bold = FontVariation.new()
	bold.base_font = font
	bold.variation_opentype = {TextServerManager.get_primary_interface().name_to_tag("wght"): 650}
	cam = Camera2D.new()
	cam.position = Vector2(180, 325)
	add_child(cam)
	var layer := CanvasLayer.new()
	add_child(layer)
	hud = Node2D.new()
	layer.add_child(hud)
	hud.draw.connect(_draw_hud)
	dust = CPUParticles2D.new()
	dust.emitting = false
	dust.amount = 60
	dust.lifetime = 0.7
	dust.spread = 70.0
	dust.direction = Vector2(0, 1)
	dust.initial_velocity_min = 40.0
	dust.initial_velocity_max = 110.0
	dust.gravity = Vector2(0, 260)
	dust.scale_amount_min = 2.0
	dust.scale_amount_max = 4.0
	dust.color = Color("#C9A06A")
	add_child(dust)
	snd_saw = AudioStreamPlayer.new()
	snd_saw.stream = load("res://saw.wav")
	add_child(snd_saw)
	snd_clac = AudioStreamPlayer.new()
	snd_clac.stream = load("res://clac.wav")
	add_child(snd_clac)
	var rng := RandomNumberGenerator.new()
	rng.seed = 7
	for i in 10:
		var y := YT + 6 + i * 8.6 + rng.randf_range(-2, 2)
		var pts := PackedVector2Array()
		var ph := rng.randf_range(0, 6)
		for k in 34:
			var x := XL + k * 10.0
			pts.append(Vector2(x, y + sin(x / 37.0 + ph) * 1.6))
		grain.append(pts)
	pub()

func dirv(deg: float) -> Vector2:
	return Vector2(cos(deg_to_rad(deg)), -sin(deg_to_rad(deg)))

func cuts(deg: float) -> Array:
	var c := cos(deg_to_rad(deg)) / sin(deg_to_rad(deg))
	return [PV.x + 45.0 * c, PV.x - 45.0 * c]   # x en haut, x en bas

func handle_pos() -> Vector2:
	return PV + dirv(a) * LB

func word(deg: int) -> String:
	if deg < 90: return "aigu"
	if deg == 90: return "droit"
	return "obtus"

# ---------- dessin du monde ----------
func _process(delta: float) -> void:
	t += delta
	queue_redraw()
	hud.queue_redraw()

func poly_wood(poly: PackedVector2Array, off: Vector2) -> void:
	var p2 := PackedVector2Array()
	for p in poly: p2.append(p + off)
	var sh := PackedVector2Array()
	for p in p2: sh.append(p + Vector2(0, 7))
	draw_colored_polygon(sh, Color(0, 0, 0, 0.13))
	draw_colored_polygon(p2, WOOD)
	for g in grain:
		var gl := PackedVector2Array()
		for q in g: gl.append(q + off)
		for seg in Geometry2D.intersect_polyline_with_polygon(gl, p2):
			draw_polyline(seg, Color(WOOD_D, 0.55), 1.4, true)
	var closed := p2.duplicate()
	closed.append(p2[0])
	draw_polyline(closed, Color("#8A5E33"), 2.0, true)

func _draw() -> void:
	draw_rect(Rect2(-200, YB + 7, 760, 26), Color("#8B6A4E"))
	draw_rect(Rect2(-200, YB + 7, 760, 4), Color("#6E5139"))
	var ca: int = cut_a if state in ["cut", "done"] else a
	var xs := cuts(ca)
	labels.clear()
	if state in ["cut", "done"]:
		poly_wood(PackedVector2Array([Vector2(XL, YT), Vector2(xs[0], YT), Vector2(xs[1], YB), Vector2(XL, YB)]), Vector2.ZERO)
		poly_wood(PackedVector2Array([Vector2(xs[0], YT), Vector2(XR, YT), Vector2(XR, YB), Vector2(xs[1], YB)]), piece_off)
		draw_angles(xs)
	else:
		poly_wood(PackedVector2Array([Vector2(XL, YT), Vector2(XR, YT), Vector2(XR, YB), Vector2(XL, YB)]), Vector2.ZERO)
		draw_blade()

func draw_blade() -> void:
	var d := dirv(a)
	var p1 := PV - d * LB
	var p2 := PV + d * LB
	draw_line(p1 + Vector2(0, 4), p2 + Vector2(0, 4), Color(0, 0, 0, 0.15), 6.0, true)
	draw_line(p1, p2, Color("#5B6B7A"), 5.0, true)
	# dents qui bougent pendant la coupe
	var n := d.orthogonal()
	var k := 0.0
	while k < LB * 2:
		var q := p1 + d * fmod(k + cut_prog * 3.0, LB * 2)
		draw_line(q, q + n * 5 + d * 4, Color("#5B6B7A"), 2.0, true)
		k += 12.0
	if state == "ready" and not touched:
		var u := fmod(t, 1.6) / 1.6
		var g := p2.lerp(p1, u)
		draw_circle(g, 16, Color(BLUE, 0.25 * (1.0 - u * 0.5)))
		draw_circle(g, 8, Color(BLUE, 0.5))
	var h := p2
	var pulse := 1.0 + (0.08 * sin(t * 5.0) if state == "set" else 0.0)
	draw_circle(h + Vector2(0, 3), 24 * pulse, Color(0, 0, 0, 0.15))
	draw_circle(h, 24 * pulse, BLUE)
	draw_arc(h, 13, -2.4, -0.7, 16, PAPER, 3.0, true)
	draw_arc(h, 13, 0.74, 2.4, 16, PAPER, 3.0, true)

var labels := []   # textes des angles : dessinés dans l'interface (nets même quand la caméra zoome)

func ang_label(c: Vector2, a0: float, a1: float, txt: String, col: Color, s: float) -> void:
	if s <= 0.01: return
	var r := 24.0 * s
	draw_arc(c, r, a0, a1, 32, col, 3.0, true)
	var mid := (a0 + a1) / 2.0
	labels.append([c + Vector2(cos(mid), sin(mid)) * (24.0 + 20.0), txt, col, s])

func draw_angles(xs: Array) -> void:
	labels.clear()
	var ra := deg_to_rad(cut_a)
	var bot := Vector2(xs[1], YB) + piece_off
	var top := Vector2(xs[0], YT) + piece_off
	ang_label(bot, -ra, 0.0, "%d°" % cut_a, BLUE, show_a)
	ang_label(top, 0.0, PI - ra, "%d°" % (180 - cut_a), ORANGE, show_b)
	if flash > 0.0:
		draw_line(Vector2(XL, YB + 1), Vector2(xs[1], YB + 1), Color(GREEN, flash), 5.0, true)
		draw_line(bot, bot + Vector2(XR - xs[1], 0), Color(GREEN, flash), 5.0, true)

# ---------- l'interface (ne bouge pas avec la caméra) ----------
func vsize() -> Vector2:
	return get_viewport_rect().size

func btn_pos(i: int) -> Vector2:
	var s := vsize()
	return Vector2(s.x / 2 + (i * 120), s.y - 130)

func restart_rect() -> Rect2:
	var s := vsize()
	return Rect2(s.x / 2 - 110, s.y - 76, 220, 56)

func ctext(n: Node2D, f: Font, s: String, c: Vector2, fs: int, col: Color) -> void:
	var w := f.get_string_size(s, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x
	n.draw_string(f, c + Vector2(-w / 2, fs * 0.36), s, HORIZONTAL_ALIGNMENT_LEFT, -1, fs, col)

func _draw_hud() -> void:
	var s := vsize()
	# la bulle (la seule consigne)
	var fs := 19
	var w := bold.get_string_size(hint, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x + 40
	var r := Rect2(s.x / 2 - w / 2, 64, w, 52)
	var sb := StyleBoxFlat.new()
	sb.bg_color = PAPER
	sb.set_corner_radius_all(16)
	sb.shadow_color = Color(0, 0, 0, 0.12)
	sb.shadow_size = 8
	sb.shadow_offset = Vector2(0, 3)
	sb.border_color = ORANGE if verdict == "no" else (GREEN if verdict == "ok" else Color("#E3D9C6"))
	sb.set_border_width_all(2)
	hud.draw_style_box(sb, r)
	var col := GREEN if verdict == "ok" else INK
	ctext(hud, bold, hint, r.get_center(), fs, col)
	var ct := get_viewport().get_canvas_transform()
	for l in labels:
		var lfs := int(22 * l[3] * ct.get_scale().x)
		if lfs >= 2:
			var sp: Vector2 = ct * l[0]
			var lw := bold.get_string_size(l[1], HORIZONTAL_ALIGNMENT_LEFT, -1, lfs).x
			hud.draw_string_outline(bold, sp + Vector2(-lw / 2, lfs * 0.36), l[1], HORIZONTAL_ALIGNMENT_LEFT, -1, lfs, 5, PAPER)
			hud.draw_string(bold, sp + Vector2(-lw / 2, lfs * 0.36), l[1], HORIZONTAL_ALIGNMENT_LEFT, -1, lfs, l[2])
	if state in ["set", "ready"]:
		for i in [-1, 1]:
			var p := btn_pos(i)
			hud.draw_circle(p + Vector2(0, 3), 28, Color(0, 0, 0, 0.12))
			hud.draw_circle(p, 28, PAPER)
			hud.draw_arc(p, 28, 0, TAU, 40, Color("#CFC3AE"), 2.0, true)
			ctext(hud, bold, "−" if i < 0 else "+", p, 30, INK)
		var c := Vector2(s.x / 2, s.y - 138)
		ctext(hud, bold, "%d°" % a, c, 48, BLUE)
		ctext(hud, font, word(a), c + Vector2(0, 40), 18, Color("#5A5566"))
	if state == "cut" and show_sum > 0.05:
		ctext(hud, bold, "%d° + %d° = 180°" % [cut_a, 180 - cut_a], Vector2(s.x / 2, s.y - 160), maxi(2, int(24 * show_sum)), INK)
		ctext(hud, font, "Le bord est droit.", Vector2(s.x / 2, s.y - 124), 17, Color(Color("#5A5566"), show_sum))
	if state == "done":
		ctext(hud, bold, "%d° + %d° = 180°" % [cut_a, 180 - cut_a], Vector2(s.x / 2, s.y - 160), 24, INK)
		var rr := restart_rect()
		var sb2 := StyleBoxFlat.new()
		sb2.bg_color = BLUE
		sb2.set_corner_radius_all(14)
		hud.draw_style_box(sb2, rr)
		ctext(hud, bold, "Recommencer", rr.get_center(), 19, PAPER)

# ---------- gestes ----------
func _unhandled_input(e: InputEvent) -> void:
	if e is InputEventMouseButton and e.button_index == MOUSE_BUTTON_LEFT:
		if e.pressed: press(e.position, get_global_mouse_position())
		else: release()
	elif e is InputEventMouseMotion and drag != "":
		move(get_global_mouse_position())

func press(sp: Vector2, wp: Vector2) -> void:
	if state == "done":
		if restart_rect().has_point(sp): reset()
		return
	if state not in ["set", "ready"]: return
	for i in [-1, 1]:
		if sp.distance_to(btn_pos(i)) < 34:
			a = clampi(a + i, 30, 150)
			state = "ready"
			hint = "Glisse le long de la lame"
			pub()
			return
	if wp.distance_to(handle_pos()) < 40:
		drag = "handle"
		return
	if state == "ready":
		var d := dirv(a)
		var rel := wp - PV
		if absf(rel.dot(d.orthogonal())) < 30 and absf(rel.dot(d)) < LB:
			drag = "blade"
			drag_start = wp
			cut_prog = 0.0
			touched = true
			snd_saw.play()
			dust.position = Vector2(cuts(a)[0], YT)
			dust.emitting = true

func move(wp: Vector2) -> void:
	if drag == "handle":
		var v := wp - PV
		var deg := rad_to_deg(atan2(-v.y, v.x))
		a = clampi(roundi(deg), 30, 150)
		state = "ready"
		hint = "Glisse le long de la lame"
		pub()
	elif drag == "blade":
		var d := dirv(a)
		cut_prog = absf((wp - drag_start).dot(d))
		var xs := cuts(a)
		dust.position = Vector2(xs[0], YT).lerp(Vector2(xs[1], YB), clampf(cut_prog / 110.0, 0, 1))
		if cut_prog >= 110.0: do_cut()

func release() -> void:
	if drag == "blade":
		dust.emitting = false
		snd_saw.stop()
	drag = ""

func do_cut() -> void:
	drag = ""
	dust.emitting = false
	cut_a = a
	state = "cut"
	hint = "Regarde les 2 coins"
	pub()
	var xs := cuts(cut_a)
	var focus := Vector2((xs[0] + xs[1]) / 2 + 40, (YT + YB) / 2)
	var tw := create_tween()
	tw.tween_property(self, "piece_off", Vector2(44, 0), 0.5).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	tw.parallel().tween_property(cam, "zoom", Vector2(1.7, 1.7), 0.7).set_trans(Tween.TRANS_SINE)
	tw.parallel().tween_property(cam, "position", focus, 0.7).set_trans(Tween.TRANS_SINE)
	tw.tween_property(self, "show_a", 1.0, 0.35).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	tw.tween_interval(0.9)
	tw.tween_property(self, "show_b", 1.0, 0.35).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	tw.tween_interval(0.9)
	tw.tween_property(self, "show_sum", 1.0, 0.3)
	tw.parallel().tween_property(self, "flash", 1.0, 0.3)
	tw.tween_interval(1.0)
	tw.tween_callback(finish)

func finish() -> void:
	state = "done"
	verdict = "ok" if cut_a == GOAL else "no"
	hint = "Juste : 45°" if verdict == "ok" else "Il faut 45° : recommence"
	if verdict == "ok": snd_clac.play()
	var tw := create_tween()
	tw.tween_property(cam, "zoom", Vector2.ONE, 0.6).set_trans(Tween.TRANS_SINE)
	tw.parallel().tween_property(cam, "position", Vector2(180, 325), 0.6)
	tw.parallel().tween_property(self, "flash", 0.0, 0.6)
	pub()

func reset() -> void:
	a = 90
	state = "set"
	verdict = ""
	hint = "Tourne la lame jusqu'à 45°"
	piece_off = Vector2.ZERO
	show_a = 0.0
	show_b = 0.0
	show_sum = 0.0
	flash = 0.0
	touched = false
	pub()

# ---------- pont pour les tests (page web seulement) ----------
func to_frac(wp: Vector2) -> Vector2:
	return (get_viewport().get_canvas_transform() * wp) / vsize()

func pub() -> void:
	if not OS.has_feature("web"): return
	var d := dirv(a)
	var info := {
		"state": state, "a": a, "cut": cut_a, "verdict": verdict, "hint": hint,
		"handle": to_frac(handle_pos()), "bladeTop": to_frac(PV + d * 100), "bladeBot": to_frac(PV - d * 100),
		"minus": btn_pos(-1) / vsize(), "plus": btn_pos(1) / vsize(),
		"restart": restart_rect().get_center() / vsize()
	}
	for k in ["handle", "bladeTop", "bladeBot", "minus", "plus", "restart"]:
		info[k] = [info[k].x, info[k].y]
	JavaScriptBridge.eval("window.__g = " + JSON.stringify(info) + ";", true)
