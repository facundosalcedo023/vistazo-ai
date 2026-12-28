' Abre Vistazo AI sin mostrar una ventana negra
Dim s, f, d
Set s = CreateObject("WScript.Shell")
Set f = CreateObject("Scripting.FileSystemObject")
d = f.GetParentFolderName(WScript.ScriptFullName)
If Not f.FileExists(f.GetParentFolderName(d) & "\Videos\tools\deno\deno.exe") Then
  MsgBox "Falta una parte de Vistazo. Volve a abrir el instalador.", 48, "Vistazo AI"
Else
  s.Run "cmd.exe /d /c """"" & d & "\arrancar.cmd""""", 0, False
End If
