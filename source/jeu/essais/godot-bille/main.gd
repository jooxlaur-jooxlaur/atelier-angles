# Essai Godot n° 2 : la bille sur l'étagère (moteur physique de Godot). Même scène que essais/web-bille.html.
# Le coin du mur fait 90° : une pièce de 35° y est déjà. Le joueur choisit la cale (− / +), pose la bille :
# 35 + cale = 90 → l'étagère est droite, la bille reste ; sinon elle penche, la bille roule et tombe.
extends Node2D

const PIV := Vector2(40, 300)
const SL := 250.0
const GIVEN := 35
const GOAL := 55
const INK := Color("#2B2A33")
const BLUE := Color("#2E6FD8")
const ORANGE := Color("#E07A1F")
const GREEN := Color("#2F8F4E")
const PAPER := Color("#FFFCF5")
const WOOD := Color("#DDB07A")

var c := 40
var state := "set"            # set, test, done
var verdict := ""
var hint := "La cale : 35° + ? = 90°"
var tilt := 0.0               # degrés, positif = l'étagère penche vers le bas
var t := 0.0
var t_test := 0.0
var font: FontFile
var bold: FontVariation
var hud: Node2D
var shelf: StaticBody2D
var ball: RigidBody2D
var ball_start := Vector2.ZERO
var snd_roll: AudioStreamPlayer
var snd_toc: AudioStreamPlayer
var snd_clac: AudioStreamPlayer

func _ready() -> void:
	font = load("res://lexend.woff2")
	bold = FontVariation.new()
	bold.base_font = font
	bold.variation_opentype = {TextServerManager.get_primary_interface().name_to_tag("wght"): 650}
	var cam := Camera2D.new()
	cam.position = Vector2(180, 330)
	add_child(cam)
	var layer := CanvasLayer.new()
	add_child(layer)
	hud = Node2D.new()
	layer.add_child(hud)
	hud.draw.connect(_draw_hud)
	# le sol et le mur (physique)
	add_static(Vector2(180, 612), Vector2(1400, 24), 0.0)
	add_static(Vector2(28, 360), Vector2(24, 600), 0.0)
	# l'étagère : un corps fixe qu'on fait tourner autour du mur
	shelf = StaticBody2D.new()
	shelf.position = PIV
	var cs := CollisionShape2D.new()
	var rs := RectangleShape2D.new()
	rs.size = Vector2(SL, 14)
	cs.shape = rs
	cs.position = Vector2(SL / 2, -7)
	shelf.add_child(cs)
	var pm := PhysicsMaterial.new()
	pm.friction = 0.8
	shelf.physics_material_override = pm
	add_child(shelf)
	snd_roll = player("res://roll.wav")
	snd_toc = player("res://toc.wav")
	snd_clac = player("res://clac.wav")
	pub()

func player(path: String) -> AudioStreamPlayer:
	var p := AudioStreamPlayer.new()
	p.stream = load(path)
	add_child(p)
	return p

func add_static(pos: Vector2, size: Vector2, rot: float) -> void:
	var b := StaticBody2D.new()
	b.position = pos
	b.rotation = rot
	var cs := CollisionShape2D.new()
	var rs := RectangleShape2D.new()
	rs.size = size
	cs.shape = rs
	b.add_child(cs)
	var pm := PhysicsMaterial.new()
	pm.friction = 0.7
	pm.bounce = 0.35
	b.physics_material_override = pm
	add_child(b)

func _process(delta: float) -> void:
	t += delta
	if state == "test":
		t_test += delta
		var moved := ball.position.distance_to(ball_start)
		if t_test > 2.2 and moved < 3.0:
			finish(true)
		elif moved > 40.0 and (ball.position.y > 560.0 or t_test > 4.0):
			finish(false)
	queue_redraw()
	hud.queue_redraw()

# ---------- dessin ----------
func shelf_dir() -> Vector2:
	return Vector2.RIGHT.rotated(deg_to_rad(tilt))

func wedge(a0: float, a1: float, r: float, col: Color) -> void:
	var pts := PackedVector2Array([PIV])
	for i in 21:
		var a: float = lerp(a0, a1, i / 20.0)
		pts.append(PIV + Vector2(cos(a), sin(a)) * r)
	draw_colored_polygon(pts, col)
	var cl := pts.duplicate()
	cl.append(PIV)
	draw_polyline(cl, Color("#8A5E33"), 1.5, true)

func _draw() -> void:
	draw_rect(Rect2(-300, 600, 960, 60), Color("#CDBFA6"))
	draw_rect(Rect2(-300, 0, 316, 640), Color("#E7DCC8"))
	draw_rect(Rect2(14, 0, 2, 640), Color("#CDBFA6"))
	# le coin : la pièce donnée (35°) et la cale (choisie), sous l'étagère
	var down := PI / 2
	var shelf_a := deg_to_rad(tilt)
	var given_end := down - deg_to_rad(GIVEN)
	wedge(given_end, down, 82, Color("#C9D8F2"))
	var cale_end := given_end - deg_to_rad(c) if state == "set" else shelf_a
	wedge(cale_end, given_end, 82, Color("#F6D2AE"))
	draw_arc(PIV, 54, given_end, down, 24, BLUE, 3.0, true)
	draw_arc(PIV, 46, cale_end, given_end, 24, ORANGE, 3.0, true)
	# l'étagère
	var d := shelf_dir()
	var n := Vector2(d.y, -d.x)
	var poly := PackedVector2Array([PIV, PIV + d * SL, PIV + d * SL + n * 14, PIV + n * 14])
	var sh := PackedVector2Array()
	for p in poly: sh.append(p + Vector2(0, 6))
	draw_colored_polygon(sh, Color(0, 0, 0, 0.13))
	draw_colored_polygon(poly, WOOD)
	var cl := poly.duplicate()
	cl.append(poly[0])
	draw_polyline(cl, Color("#8A5E33"), 2.0, true)
	if ball:
		draw_circle(ball.position + Vector2(3, 5), 12, Color(0, 0, 0, 0.15))
		draw_circle(ball.position, 12, Color("#D84A3A") if verdict != "ok" else GREEN)
		var spin := ball.rotation
		draw_arc(ball.position, 8, spin, spin + 1.6, 10, Color(1, 1, 1, 0.7), 2.0, true)

# ---------- interface ----------
func vsize() -> Vector2:
	return get_viewport_rect().size

func btn_pos(i: int) -> Vector2:
	var s := vsize()
	return Vector2(s.x / 2 + i * 120, s.y - 190)

func main_rect() -> Rect2:
	var s := vsize()
	return Rect2(s.x / 2 - 120, s.y - 110, 240, 56)

func ctext(f: Font, s: String, p: Vector2, fs: int, col: Color) -> void:
	var w := f.get_string_size(s, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x
	hud.draw_string(f, p + Vector2(-w / 2, fs * 0.36), s, HORIZONTAL_ALIGNMENT_LEFT, -1, fs, col)

func _draw_hud() -> void:
	var s := vsize()
	var fs := 19
	var w := bold.get_string_size(hint, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x + 40
	var r := Rect2(s.x / 2 - w / 2, 64, w, 52)
	var sb := StyleBoxFlat.new()
	sb.bg_color = PAPER
	sb.set_corner_radius_all(16)
	sb.shadow_color = Color(0, 0, 0, 0.12)
	sb.shadow_size = 8
	sb.border_color = ORANGE if verdict == "no" else (GREEN if verdict == "ok" else Color("#E3D9C6"))
	sb.set_border_width_all(2)
	hud.draw_style_box(sb, r)
	ctext(bold, hint, r.get_center(), fs, GREEN if verdict == "ok" else INK)
	# les mesures écrites dans le coin (nettes : dans l'interface)
	var ct := get_viewport().get_canvas_transform()
	var down := PI / 2
	var ge := down - deg_to_rad(GIVEN)
	var m1 := (ge + down) / 2
	ctext(bold, "35°", ct * (PIV + Vector2(cos(m1), sin(m1)) * 104), 20, BLUE)
	if state == "set":
		var ce := ge - deg_to_rad(c)
		var m2 := (ce + ge) / 2
		ctext(bold, "?", ct * (PIV + Vector2(cos(m2), sin(m2)) * 104), 22, ORANGE)
		for i in [-1, 1]:
			var p := btn_pos(i)
			hud.draw_circle(p + Vector2(0, 3), 28, Color(0, 0, 0, 0.12))
			hud.draw_circle(p, 28, PAPER)
			hud.draw_arc(p, 28, 0, TAU, 40, Color("#CFC3AE"), 2.0, true)
			ctext(bold, "−" if i < 0 else "+", p, 30, INK)
		ctext(bold, "%d°" % c, btn_pos(0), 46, ORANGE)
	var rr := main_rect()
	var sb2 := StyleBoxFlat.new()
	sb2.bg_color = BLUE
	sb2.set_corner_radius_all(14)
	if state != "test":
		hud.draw_style_box(sb2, rr)
		ctext(bold, "Poser la bille" if state == "set" else "Recommencer", rr.get_center(), 19, PAPER)

# ---------- gestes ----------
func _unhandled_input(e: InputEvent) -> void:
	if not (e is InputEventMouseButton and e.pressed and e.button_index == MOUSE_BUTTON_LEFT): return
	var sp: Vector2 = e.position
	if state == "set":
		for i in [-1, 1]:
			if sp.distance_to(btn_pos(i)) < 34:
				c = clampi(c + i, 10, 80)
				pub()
				return
		if main_rect().has_point(sp): drop()
	elif state == "done" and main_rect().has_point(sp):
		reset()

func drop() -> void:
	state = "test"
	hint = "La bille est posée…"
	var target := float(GIVEN + c - 90)   # > 0 : le coin est trop ouvert, l'étagère monte ; < 0 : elle penche
	var tw := create_tween()
	tw.tween_method(func(v: float) -> void:
		tilt = v
		shelf.rotation = deg_to_rad(v), 0.0, -target, 0.45).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	tw.tween_callback(spawn_ball)
	pub()

func spawn_ball() -> void:
	ball = RigidBody2D.new()
	var cs := CollisionShape2D.new()
	var sh := CircleShape2D.new()
	sh.radius = 12
	cs.shape = sh
	ball.add_child(cs)
	var pm := PhysicsMaterial.new()
	pm.friction = 0.8
	pm.bounce = 0.35
	ball.physics_material_override = pm
	ball.mass = 0.2
	ball.contact_monitor = true
	ball.max_contacts_reported = 4
	ball.body_entered.connect(func(_b: Node) -> void:
		if ball and ball.linear_velocity.length() > 60.0: snd_toc.play())
	var d := shelf_dir()
	ball_start = PIV + d * 150 + Vector2(d.y, -d.x) * 27
	ball.position = ball_start
	add_child(ball)
	t_test = 0.0
	if absf(tilt) > 0.01: snd_roll.play()

func finish(stays: bool) -> void:
	state = "done"
	verdict = "ok" if stays else "no"
	hint = "Juste : la bille reste" if stays else "Elle roule : 90° − 35° = ?"
	if stays: snd_clac.play()
	pub()

func reset() -> void:
	if ball:
		ball.queue_free()
		ball = null
	c = 40
	state = "set"
	verdict = ""
	tilt = 0.0
	shelf.rotation = 0.0
	hint = "La cale : 35° + ? = 90°"
	pub()

# ---------- pont pour les tests (page web seulement) ----------
func pub() -> void:
	if not OS.has_feature("web"): return
	var s := vsize()
	var info := {
		"state": state, "c": c, "verdict": verdict, "hint": hint, "tilt": tilt,
		"minus": [btn_pos(-1).x / s.x, btn_pos(-1).y / s.y], "plus": [btn_pos(1).x / s.x, btn_pos(1).y / s.y],
		"main": [main_rect().get_center().x / s.x, main_rect().get_center().y / s.y]
	}
	JavaScriptBridge.eval("window.__g = " + JSON.stringify(info) + ";", true)
