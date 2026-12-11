/**
 * NAV82_QR_LINKS — QR-коды в настройках.
 *
 * Было:
 *   Android -> https://github.com/.../releases/latest  (страница, надо ещё
 *              найти файл и нажать; в РФ GitHub периодически недоступен)
 *   iPhone  -> https://web-nine-dusky-40.vercel.app     (адрес превью-деплоя,
 *              который уже отдавал версию 1.9.0)
 *
 * Стало:
 *   Android -> прямая ссылка на APK последнего релиза (стабильное имя ассета,
 *              его публикует release.yml)
 *   iPhone  -> адрес веб-версии
 *
 * Патч идемпотентен: заменяет data-URI у картинки с конкретным alt.
 */

export const APK_QR_URL =
  'https://github.com/sposob-coder/bogosluzhenie-segodnya/releases/latest/download/bogosluzhenie_segodnya.apk';
export const WEB_QR_URL = 'https://web-nine-dusky-40.vercel.app';

const APK_QR =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAQ4AAAEOCAIAAAD3027yAAAGG0lEQVR42u3dW47jIBAF0GGU/W+5ZwFRa1CpHmCf890dGydXoBKU18/Pzx/gf/56BCAqICogKiAqICogKoCogKiAqICowIk+O3+01hq8xZ1dall3WLcjru4Ovz859jexe965VtZ/zf7GzCpgAQaiAqICogLX+sT+7bRKUVZdqLOSFqsCxcYVe86xKllWdeu035hZBUQFRAVEBUQFrvXJ+qDOKkfsWp01n51PrntiWfu7YiOtM1tJM6uAqICogKiAqMC1Pu8Zat1pyqza2uyeq537yar+mVXAAgxEBRAVEBVo9KIK2Ozeraw7rOu7lfU3O26siZlVQFRAVEBUQFTgWmkVsPNrGrN9tzrvJ2sUnR31z/+NmVVAVEBUQFRAVOBawQrY7Jv7vs1WpWKf09npvXMPWNa4TvuNmVVAVEBUQFRAVOBa68bzaFlVl9kTfM/YGRUbl1OQYAEGogKICogKNFqndV//VlfdyjrBN3uiMKszWOypnr/jy7sgwQIMRAVEBUQFXi+tArbzXzvO78eeVRPLehoxnf276nT+EswqYAEGogKiAqIC11qn7YPaUbd/qW5fVuwO655G59Xr9uN1nqY0q4CogKiAqICowLW2OuF3vm0wJla96TxR2LlzrM7sSOuqrPaAgQUYiAqICogKPFprJ/zOk4Cdu7Bio+h8hnVOe+tl3XdhVgFRAVEBUQFRgWtd8C7IG/dBZY3itOpfZ/ew0962YFYBCzAQFRAVEBW41if2b509o86vOMXuOav22Pl8Zjt6zfaRM6uAqICogKiAqMC1tipgp/XCilUw6na7dVZvdp7q7Eh37me2o5dZBSzAQFRAVEBU4GU+WR80u6sndoc799O57yirijj7DLN+LVnv5Yw9Z7MKWICBqICogKjAg6y6zk6db5Ds/JusUcSeYec5xNPGVUcfMLAAA1EBUQFRgUcL7gHL6j01u8Mqq8fX7KnM02p0O1ePfXJn1y+zCogKiAqICogKPEhaJ/zOHvKz/cROextjVt+tulF0vm+0rg+/WQUswEBUQFRAVOBaa7bKMbvvqK5aMtvnqlNddWt235pZBSzAQFRAVEBU4EFW5/6c2apU3edkjT3LU6ttnU/MrAIWYCAqICogKvAg6/yTgKf1de/sBp9VkcuqZd34fgF9wMACDEQFRAVEBV4vrRN+XVf5up1IdZ+8M4rYE4td6/x+9Z1Pfue/zCpgAQaiAqICogIP8pA9YMHBl3Wa2lG3S61T5062rF9m7LdqVgELMBAVEBUQFbjWmu0HdVr//M6x16k7O9l5ejFr7PaAgQUYiAqICogKvN6qe6/i+XWzzi5bnR3+6+657lRmZ1XTrAKiAqICogKiAi+z1QfstN7vnVeP3WHWEzutLpT17WTVxOp2qZlVwAIMRAVEBUQFHuST9UF1laJYPSd29dhIY0+jrvpXVzfr/HZiv5a6fXRmFRAVEBUQFRAVuNZWBSxr/1Ld+bjOU3Wdvd/rKmlZ33vWWdfON2OaVcACDEQFRAVEBV5mde78mT072XmHWVev2znWWTM8rSOcWQVEBUQFRAVEBV5mzXZon+39XvfewKyRzlalZuuKMXW/H7MKiAqICogKiApcq7AP2I7O9wZm3U/nHZ72XsXOimXW88kau1kFLMBAVEBUQFTgWmu2ghG86bL6UufVs+4wqzvWbKUx9uQ7d7uZVcACDEQFRAVEBa5V2Ak/y3d1oq6ec1rX/Z1xZd1P55sLYlfv/ByzCogKiAqICogKPMg67exb59sP63ZPZV19x2lvJZi9Z33AwAIMRAVEBUQF+HJcH7DOq+/cT9YnZ1VvsnayxcaedQ7xtD5pTkGCBRiICogKiAo82uepA+vsTv8t6yRgbFx1+6Cy3p5Zd+Ky7ns3q4CogKiAqICowLUeUgGbrQvF7vBb58nErCfWuYsv9jf6gIEFGIgKiAqICrxeWgWss77UWXU5/12ZdW9I7NyFNfvWS7MKWICBqICogKjAo626vUlZsmoaN+6w6vwust6J0HkysXPvn1kFRAVEBUQFRAWutc7f4wRmFRAVEBUQFUBUQFRAVEBUQFRAVEBUgF/8A7EymjHwW0R7AAAAAElFTkSuQmCC';
const WEB_QR =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMYAAADGCAIAAAAG+WgKAAADlklEQVR42u3dS27jMBAFwCjI/a/sHMAbotE/SVXLgRM78gM5D6TE6/P5/ECeX5cAkUKkECkQKUQKkQKRQqQQKRApav2dvOi6rsGPeLIKefIJ635P3fXpfK+s78IohYkPkUKkQKS4V+OL/c8/5qTRzDas73+Z7WWz34VRChMfIoVIgUjxvMaX1Q5ibSXWsLKa2slPxf6urJ7Y+V0YpTDxIVKIFIgUb2h8s+paWF0vM0qBSCFSiBSIFBrfSefKanNZq36zf4VRChMfiBQihUhBbuPrbCt1981l7fyMfZ6sDjjbHI1SiBQihUiBSHH3xje7s7Gul8V2h9a9Zv93YZRCpBApRApEisWuZ+wkjK2OZXWlzrsIjVKY+ECkEClECo4Fz+ObXQvLaoWd3a3z+ZlZ/Tf27kYpTHyIFCIFIsUaV91aWF3LqFuby2q7sXfff52dwI6JD5ECkUKkeEPjmz1zPNaeOp/D2dm5stYus9qlUQoTHyKFSIFIsUbhk1vqGs3Jb657yuW2vanbzpE3SmHiQ6QQKRAp1ri27QnsXCucPZM962rMrhUapTDxIVKIFIgUiw2v8Z38VF3r6fwr6ppj3Sl+sc9jlMLEh0ghUiBS3KvxZa1Gzd5bt/+5l7MnOGStrhqlMPEhUogUiBT3anxZ3S3Weur2eW47Rz6ra2c1R/fxYeJDpECkECne2fhifaHuFIPO+wpnz4bI6mVZvd4ohYkPkUKkQKR4XuOru1Ns/zkLWT1x9oSLus9jlMLEh0ghUiBSrPHqZ3XW9bvO3zP77kYpTHyIFCIFIsViwSe3ZPWyba2w8907n8zZ+SQZoxQmPkQKkQKR4l6Nr24HYN054J2nome1y6wOGOtuWVfDKIWJD5FCpECkWOOabT3BD924Mrh/N+ZsQzdKYeJDpBApECkWC67xdfpuGVn7GLNe09ma63Z1Oo8PEx8iBSKFSPHOxnfSwuoaTdZPdb4mdg1nz2LIei+jFCY+RAqRApHi7o0vqwd17lq849kQnWf/xa6zUQoTHyKFSIFI8YbG12n2JLusRpy1O7RuVdQohYkPkQKRQqTQ+Da0p7pWGHvKZWx3aOde2bpn3RilMPEhUogUiBTPa3zb7i+r6zh1p0VknZrXeWafUQoTHyKFSIFI8bzGN7uLMquXZd2jV3cW4baT7t3Hh4kPkQKRQqS4lVuex4dRCpECkUKkECkQKUQKkQKRQqQQKV7sH7jYNcv5hpxBAAAAAElFTkSuQmCC';

// Маркеры для build_assets: начало base64 новой картинки. Если замена не
// прошла, этих строк в бандле не будет.
export const APK_QR_MARKER = APK_QR.slice(0, 96);
export const WEB_QR_MARKER = WEB_QR.slice(0, 96);

export function apply(js) {
  let out = js;
  out = out.replace(
    /(alt:"QR-код: скачать APK для Android",src:")data:image\/png;base64,[^"]+"/,
    `$1${APK_QR}"`
  );
  out = out.replace(
    /(alt:"QR-код: веб-версия для iPhone",src:")data:image\/png;base64,[^"]+"/,
    `$1${WEB_QR}"`
  );
  return out;
}
