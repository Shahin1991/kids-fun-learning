import Vision; import CoreImage; import Foundation
// cutout in out [instance numbers] : keeps the main subject(s), everything else transparent
let a = CommandLine.arguments
let ci = CIImage(contentsOf: URL(fileURLWithPath: a[1]), options: [.applyOrientationProperty: true])!
let h = VNImageRequestHandler(ciImage: ci)
let r = VNGenerateForegroundInstanceMaskRequest()
try h.perform([r])
guard let o = r.results?.first else { print("NONE \(a[1])"); exit(2) }
let ids = a.count > 3 ? IndexSet(a[3].split(separator: ",").map { Int($0)! }) : o.allInstances
let buf = try o.generateMaskedImage(ofInstances: ids, from: h, croppedToInstancesExtent: true)
let img = CIImage(cvPixelBuffer: buf)
try CIContext().writePNGRepresentation(of: img, to: URL(fileURLWithPath: a[2]), format: .RGBA8, colorSpace: CGColorSpace(name: CGColorSpace.sRGB)!)
print("\(a[1].split(separator: "/").last!) instances=\(o.allInstances.count) \(Int(img.extent.width))x\(Int(img.extent.height))")
