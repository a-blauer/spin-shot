; one file that is the whole game (NOTES 604). The first time it unpacks itself into the user's own folder and starts the game; after that it only starts it.
Unicode true
!define NAME "Gnomes with Guns"
Name "${NAME}"
OutFile "${OUT}"
Icon "icon.ico"
Caption "${NAME}"
RequestExecutionLevel user
SetCompressor lzma
SetCompressorDictSize 32
SetOverwrite on
SetDatablockOptimize on
ShowInstDetails nevershow
AutoCloseWindow true
BrandingText " "
SubCaption 3 " "
XPStyle on
InstProgressFlags smooth
VIProductVersion "${VER}.0"
VIAddVersionKey "ProductName" "${NAME}"
VIAddVersionKey "FileDescription" "${NAME}"
VIAddVersionKey "FileVersion" "${VER}"
VIAddVersionKey "ProductVersion" "${VER}"
VIAddVersionKey "CompanyName" "a-blauer"
VIAddVersionKey "LegalCopyright" ""
!define ROOT "$LOCALAPPDATA\${NAME}"
!define DIR "${ROOT}\program\${VER}"
Page instfiles

Function .onInit
  IfFileExists "${DIR}\ready.txt" 0 fresh
    IfFileExists "${DIR}\${NAME}.exe" 0 fresh
      SetOutPath "${DIR}"
      Exec '"${DIR}\${NAME}.exe"'
      Quit
  fresh:
FunctionEnd

Section
  SetDetailsPrint textonly
  DetailPrint "Unpacking the game. This happens only the first time."
  SetDetailsPrint none
  RMDir /r "${ROOT}\program"
  SetOutPath "${DIR}"
  ClearErrors
  File /r "win/*.*"
  IfErrors bad
  FileOpen $0 "${DIR}\ready.txt" w
  FileWrite $0 "${VER}"
  FileClose $0
  CreateShortcut "$SMPROGRAMS\${NAME}.lnk" "${DIR}\${NAME}.exe"
  Exec '"${DIR}\${NAME}.exe"'
  Goto done
  bad:
    MessageBox MB_OK|MB_ICONEXCLAMATION "The game could not be unpacked. Is there about 1 GB of free space on the drive?"
  done:
SectionEnd
