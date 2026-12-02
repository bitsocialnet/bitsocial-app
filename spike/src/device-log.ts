// On a real phone there is no log sink on localhost, so every line also goes to a file in the app's
// Documents folder. Copy it off over USB:
//   iOS:     xcrun devicectl device copy from --device <udid> --domain-type appDataContainer \
//              --domain-identifier <bundle id> --source Documents/spike-log.txt --destination <path>
//   Android: adb shell run-as <package> cat files/spike-log.txt   (debuggable builds)
import { File, Paths } from 'expo-file-system';

let file: File | undefined;

export function startDeviceLog(header: string) {
  try {
    file = new File(Paths.document, 'spike-log.txt');
    file.write(`${header}\n`, { append: true });
  } catch {
    file = undefined;
  }
}

export function appendDeviceLog(line: string) {
  try {
    file?.write(`${line}\n`, { append: true });
  } catch {
    // logging must never break the run
  }
}
