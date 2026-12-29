' Lo llama Windows desde «Aplicaciones instaladas»: abre Vistazo en la pantalla para desinstalar
Dim s, f, d
Set s = CreateObject("WScript.Shell")
Set f = CreateObject("Scripting.FileSystemObject")
d = f.GetParentFolderName(WScript.ScriptFullName)
f.CreateTextFile(d & "\.desinstalar", True).Close
s.Run "wscript.exe """ & d & "\abrir.vbs""", 0, False
