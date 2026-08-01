Add-Type -AssemblyName System.Drawing

$sourcePath = "c:\xampp\htdocs\rizq-share\icon.png"
$outputPath = "c:\xampp\htdocs\rizq-share\ic_stat_logo.png"

$bmp = [System.Drawing.Bitmap]::FromFile($sourcePath)
$newBmp = New-Object System.Drawing.Bitmap($bmp.Width, $bmp.Height)

for ($y = 0; $y -lt $bmp.Height; $y++) {
    for ($x = 0; $x -lt $bmp.Width; $x++) {
        $pixel = $bmp.GetPixel($x, $y)
        
        # Check if the pixel is white (high R, G, B values)
        # The hand and heart are white, the background is green.
        if ($pixel.R -gt 240 -and $pixel.G -gt 240 -and $pixel.B -gt 240) {
            # Keep the white pixel
            $newBmp.SetPixel($x, $y, [System.Drawing.Color]::FromArgb($pixel.A, 255, 255, 255))
        } else {
            # Make it fully transparent
            $newBmp.SetPixel($x, $y, [System.Drawing.Color]::FromArgb(0, 0, 0, 0))
        }
    }
}

$bmp.Dispose()
$newBmp.Save($outputPath, [System.Drawing.Imaging.ImageFormat]::Png)
$newBmp.Dispose()
Write-Output "Silhouette generated successfully at $outputPath"
