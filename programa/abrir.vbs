' Abre Vistazo AI sin mostrar una ventana negra
Dim s, f, d
Set s = CreateObject("WScript.Shell")
Set f = CreateObject("Scripting.FileSystemObject")
d = f.GetParentFolderName(WScript.ScriptFullName)
' mientras se desinstala no se abre
If f.FileExists(d & "\.quitando") Then
  If DateDiff("n", f.GetFile(d & "\.quitando").DateLastModified, Now) < 5 Then WScript.Quit
End If
If Not f.FileExists(f.GetParentFolderName(d) & "\Videos\tools\deno\deno.exe") Then
  MsgBox "Falta una parte de Vistazo. Vuelve a abrir el instalador.", 48, "Vistazo AI"
Else
  On Error Resume Next
  ' la ventana propia. Si Windows no la deja abrir, sigue de la forma anterior
  If f.FileExists(d & "\Vistazo AI.exe") Then
    Err.Clear
    s.Run """" & d & "\Vistazo AI.exe""", 1, False
    If Err.Number = 0 Then WScript.Quit
  End If
  s.Run "powershell.exe -NoProfile -NonInteractive -Sta -ExecutionPolicy Bypass -File """ & d & "\abriendo.ps1""", 0, False
  On Error GoTo 0
  s.Run "cmd.exe /d /c """"" & d & "\arrancar.cmd""""", 0, False
End If
