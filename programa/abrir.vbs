' Abre Vistazo AI sin mostrar una ventana negra
Dim s, f, d
Set s = CreateObject("WScript.Shell")
Set f = CreateObject("Scripting.FileSystemObject")
d = f.GetParentFolderName(WScript.ScriptFullName)
If Not f.FileExists(f.GetParentFolderName(d) & "\Videos\tools\deno\deno.exe") Then
  MsgBox "Falta una parte de Vistazo. Volve a abrir el instalador.", 48, "Vistazo AI"
Else
  On Error Resume Next
  s.Run "powershell.exe -NoProfile -NonInteractive -Sta -ExecutionPolicy Bypass -File """ & d & "\abriendo.ps1""", 0, False
  On Error GoTo 0
  s.Run "cmd.exe /d /c """"" & d & "\arrancar.cmd""""", 0, False
End If
