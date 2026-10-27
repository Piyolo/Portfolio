# Prepare portfolio photos: normalise EXIF orientation, downscale, re-encode.
# Source photos live in the user's OneDrive Pictures folder; the processed
# copies are what the site actually ships.

Add-Type -AssemblyName System.Drawing

$srcRoot = "C:\Users\Piolo Mangilog\OneDrive\Pictures"
$dstRoot = "C:\Users\Piolo Mangilog\OneDrive\Documents\Work\Portfolio\port3\public\photos"
New-Item -ItemType Directory -Force -Path $dstRoot | Out-Null

function Get-ExifOrientation([System.Drawing.Image]$img) {
  try {
    $prop = $img.GetPropertyItem(0x0112)
    if ($prop) { return [BitConverter]::ToUInt16($prop.Value, 0) }
  } catch { }
  return 1
}

function Save-Jpeg($bitmap, [string]$path, [int]$quality) {
  $codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() |
    Where-Object { $_.MimeType -eq 'image/jpeg' }
  $params = New-Object System.Drawing.Imaging.EncoderParameters(1)
  $params.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter(
    [System.Drawing.Imaging.Encoder]::Quality, [long]$quality)
  $bitmap.Save($path, $codec, $params)
}

function Process-Photo {
  param(
    [string]$Src,
    [string]$Dst,
    [int]$MaxW,
    [int]$MaxH,
    [int]$Quality = 84
  )

  $img = [System.Drawing.Image]::FromFile((Join-Path $srcRoot $Src))
  try {
    $orientation = Get-ExifOrientation $img

    # Rotate/flip into upright space first.
    $angle = 0; $flip = $false
    switch ($orientation) {
      3 { $angle = 180 }
      6 { $angle = 270 }
      8 { $angle = 90 }
      2 { $flip = $true }
      4 { $angle = 180; $flip = $true }
      5 { $angle = 270; $flip = $true }
      7 { $angle = 90; $flip = $true }
    }

    # Scale is isotropic and happens before the rotation, so it is computed
    # from the ORIGINAL pixel dimensions. The saved bitmap ends up $dh x $dw
    # when the source needs a 90/270 turn.
    $sw = $img.Width; $sh = $img.Height

    $scale = [Math]::Min($MaxW / $sw, $MaxH / $sh)
    $scale = [Math]::Min($scale, 1.0)
    $dw = [int][Math]::Round($sw * $scale)
    $dh = [int][Math]::Round($sh * $scale)

    $bmp = New-Object System.Drawing.Bitmap($dw, $dh)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    try {
      $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
      $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
      $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
      $g.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
      $g.Clear([System.Drawing.Color]::White)
      $g.DrawImage($img, (New-Object System.Drawing.Rectangle(0, 0, $dw, $dh)))
    } finally {
      $g.Dispose()
    }

    # Apply the orientation transform properly on the scaled bitmap.
    $rotateFlip = switch ($orientation) {
      2 { [System.Drawing.RotateFlipType]::RotateNoneFlipX }
      3 { [System.Drawing.RotateFlipType]::Rotate180FlipNone }
      4 { [System.Drawing.RotateFlipType]::Rotate180FlipX }
      5 { [System.Drawing.RotateFlipType]::Rotate90FlipX }
      6 { [System.Drawing.RotateFlipType]::Rotate90FlipNone }
      7 { [System.Drawing.RotateFlipType]::Rotate270FlipX }
      8 { [System.Drawing.RotateFlipType]::Rotate270FlipNone }
      default { $null }
    }
    if ($rotateFlip) { $bmp.RotateFlip($rotateFlip) }

    $out = Join-Path $dstRoot $Dst
    Save-Jpeg $bmp $out $Quality

    $finalW = $bmp.Width; $finalH = $bmp.Height
    $bmp.Dispose()

    $kb = [math]::Round((Get-Item $out).Length / 1KB)
    "{0,-30} {1,5} x {2,-5} {3,5} KB" -f $Dst, $finalW, $finalH, $kb
  } finally {
    $img.Dispose()
  }
}

Write-Output "Processing photos -> $dstRoot`n"

Process-Photo "My pictures\1792653662067.jpg"          "portrait-cut.jpg"             1200 1600 84
Process-Photo "Some Achievements\FB_IMG_1766454782084.jpg" "milestone-techfest.jpg"   1400 788  82
Process-Photo "Some Achievements\IMG_20261022_152448.jpg"  "milestone-ched-raise.jpg" 1400 782  82
Process-Photo "My pictures\received_870418875375335.jpeg"   "milestone-lanyard.jpg"     900 1141  84
Process-Photo "My pictures\FB_IMG_1770999107770.jpg"       "editorial-mic.jpg"         1300 868  84
Process-Photo "Internship\1792653814085.jpg"               "experience-dost-office.jpg" 1400 1050 80
Process-Photo "Internship\1792653844614.jpg"               "experience-dost-team.jpg"   1400 1050 80

Write-Output "`nDone."
