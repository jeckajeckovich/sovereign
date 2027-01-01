extends SceneTree
class Town extends Node2D:
 var shapes
 var frame=0
 var start
 func _draw():
  for a in shapes:
   draw_rect(Rect2(a[0]-frame%8,a[1],a[2],a[3]),Color(a[4]))
  draw_rect(Rect2(frame*5%900,110,10,4),Color.RED)
 func _process(_dt):
  frame+=1
  if frame==10: start=Time.get_ticks_usec()
  if frame==70:
   print(DisplayServer.get_name()," ",60000000.0/(Time.get_ticks_usec()-start)," static bytes ",OS.get_static_memory_usage())
   get_tree().quit()
  queue_redraw()
func _initialize():
 var t=Town.new()
 t.shapes=JSON.parse_string(FileAccess.get_file_as_string(OS.get_cmdline_user_args()[0]))
 root.add_child(t)
