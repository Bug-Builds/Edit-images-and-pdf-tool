const routes={
  "home": {
    "slug": "",
    "title": "Proofsheet — Free Bulk Image, PDF & Seller Tools",
    "desc": "Edit photos, merge and split PDFs, clean Nykaa labels and check duplicate AWBs in your browser. No sign-up required."
  },
  "batch": {
    "title": "Batch Studio Online | Proofsheet",
    "slug": "batch-studio",
    "desc": "Resize, convert and rename photos in one pass. Save your settings for next time. Free browser tool. No sign-up required.",
    "related": [
      "compress",
      "upscale",
      "compress"
    ],
    "tip": "Add your photos, select a preset, and set the longest side, format and filename prefix. Smaller images keep their original dimensions. Save settings for next time or run the batch and download the results."
  },
  "manifest": {
    "title": "Manifest Compactor Online | Proofsheet",
    "slug": "manifest-compactor",
    "desc": "Turn courier manifest PDFs into compact shipment lists with optional barcodes and no product descriptions. Free browser tool. No sign-up required.",
    "related": [
      "awb",
      "nykaaPdf",
      "mergePdf"
    ],
    "tip": "Choose one or more text-based courier PDFs in the Delhivery or Shadowfax layout. Check shipment counts, amounts and barcodes against the originals before printing. Scanned pages cannot be read."
  },
  "awb": {
    "title": "Duplicate AWB Checker Online | Proofsheet",
    "slug": "duplicate-awb-checker",
    "desc": "Check a list of shipment tracking numbers for duplicates and export unique AWBs. Free browser tool. No sign-up required.",
    "related": [
      "manifest",
      "nykaaPdf",
      "qrcode"
    ],
    "tip": "Paste one tracking number per line. Review the repeated line numbers and correct invalid rows before saving a deduplicated text file."
  },
  "compress": {
    "title": "Compress Image Online | Proofsheet",
    "slug": "compress-image",
    "desc": "Shrink JPG, PNG and WEBP files down while keeping them looking sharp — pick a target size and let it find the best quality. Free browser tool. No sign-up required.",
    "related": [
      "batch",
      "upscale",
      "resize"
    ],
    "tip": "Add your photos and choose your compression settings. Compare the result sizes before saving the batch."
  },
  "resize": {
    "title": "Resize Image Online | Proofsheet",
    "slug": "resize-image",
    "desc": "Set exact pixel dimensions or scale by percentage, in bulk, with the aspect ratio locked or free. Free browser tool. No sign-up required.",
    "related": [
      "crop",
      "rotate",
      "photoeditor"
    ],
    "tip": "Choose a target width or percentage. Keep the aspect ratio locked to avoid stretching your products."
  },
  "crop": {
    "title": "Crop Image Online | Proofsheet",
    "slug": "crop-image",
    "desc": "Draw a crop frame once and apply it across an entire batch — built-in presets for square, 4:3, 16:9 and more. Free browser tool. No sign-up required.",
    "related": [
      "resize",
      "rotate",
      "photoeditor"
    ],
    "tip": "Set the crop on the first image. Check that the same frame works for the other images before exporting."
  },
  "convertToJpg": {
    "title": "Convert to JPG Online | Proofsheet",
    "slug": "convert-to-jpg",
    "desc": "Turn PNG, WEBP, BMP or GIF images into JPG in bulk, with a background fill for transparent areas. Free browser tool. No sign-up required.",
    "related": [
      "convertFromJpg",
      "compress",
      "resize"
    ],
    "tip": "Add the source images. JPG cannot keep transparency, so check the background after conversion."
  },
  "convertFromJpg": {
    "title": "Convert from JPG Online | Proofsheet",
    "slug": "convert-from-jpg",
    "desc": "Turn JPG images into PNG or WEBP in bulk — handy when you need transparency back. Free browser tool. No sign-up required.",
    "related": [
      "convertToJpg",
      "compress",
      "resize"
    ],
    "tip": "Choose PNG for lossless re-encoding or WebP for lighter web images. Conversion cannot restore lost details."
  },
  "rotate": {
    "title": "Rotate Image Online | Proofsheet",
    "slug": "rotate-image",
    "desc": "Rotate a whole batch by 90°, 180°, or a custom angle, and flip horizontally or vertically. Free browser tool. No sign-up required.",
    "related": [
      "resize",
      "crop",
      "photoeditor"
    ],
    "tip": "Select photos with the same orientation and apply a rotation. Check the corners before downloading."
  },
  "watermark": {
    "title": "Watermark Image Online | Proofsheet",
    "slug": "watermark-image",
    "desc": "Stamp your name, logo text or copyright line across every image — position, opacity, size and tiling all adjustable. Free browser tool. No sign-up required.",
    "related": [
      "blur",
      "compress",
      "resize"
    ],
    "tip": "Enter a short credit line and adjust its position. Check that it remains readable on light and dark photos."
  },
  "meme": {
    "title": "Meme Generator Online | Proofsheet",
    "slug": "meme-generator",
    "desc": "Drop a photo, add the classic top and bottom caption, download. No login, no watermark. Free browser tool. No sign-up required.",
    "related": [
      "html2img",
      "qrcode",
      "palette"
    ],
    "tip": "Add a picture and enter your captions. Keep each line short so the subject stays visible."
  },
  "photoeditor": {
    "title": "Photo Editor Online | Proofsheet",
    "slug": "photo-editor",
    "desc": "Brightness, contrast, saturation and one-tap presets, plus a caption — a quick once-over before you publish. Free browser tool. No sign-up required.",
    "related": [
      "resize",
      "crop",
      "rotate"
    ],
    "tip": "Try a preset or adjust brightness and contrast. Check highlights in the preview before exporting."
  },
  "blur": {
    "title": "Blur Face Online | Proofsheet",
    "slug": "blur-face",
    "desc": "Draw boxes over faces, plates or private details and pixelate or blur them out by hand. Free browser tool. No sign-up required.",
    "related": [
      "watermark",
      "compress",
      "resize"
    ],
    "tip": "Draw a box over each sensitive region. Inspect the exported result at full size before sharing."
  },
  "html2img": {
    "title": "HTML to Image Online | Proofsheet",
    "slug": "html-to-image",
    "desc": "Paste an HTML/CSS snippet, preview it live, and export it as a PNG or JPG. Free browser tool. No sign-up required.",
    "related": [
      "meme",
      "qrcode",
      "palette"
    ],
    "tip": "Paste trusted HTML, set the canvas size and check the preview. Use embedded images for reliable capture."
  },
  "removebg": {
    "title": "Remove Background Online | Proofsheet",
    "slug": "remove-background",
    "desc": "AI cuts out the background in seconds, entirely in your browser — powered by the RMBG-1.4 model. Nothing is uploaded anywhere. Free browser tool. No sign-up required.",
    "related": [
      "resize",
      "crop",
      "rotate"
    ],
    "tip": "Choose a photo with a clearly defined subject. Wait for the first model download and inspect the cutout edges."
  },
  "upscale": {
    "title": "Upscale Image Online | Proofsheet",
    "slug": "upscale-image",
    "desc": "Enlarge a photo with AI while keeping detail sharp — pick anywhere from 1.5x to 4x, entirely in your browser. Powered by Swin2SR. Free browser tool. No sign-up required.",
    "related": [
      "batch",
      "compress",
      "compress"
    ],
    "tip": "Start with one small image. Allow time for the first model download and check fine detail at full zoom."
  },
  "qrcode": {
    "title": "QR Code Generator Online | Proofsheet",
    "slug": "qr-code-generator",
    "desc": "Type a URL or any text and get a high-res, branded QR code PNG in seconds — pick your own colours and error correction level. Free browser tool. No sign-up required.",
    "related": [
      "meme",
      "html2img",
      "palette"
    ],
    "tip": "Paste your link or text, keep a clear margin and test the exported code with a phone before printing."
  },
  "palette": {
    "title": "Color Palette Online | Proofsheet",
    "slug": "color-palette",
    "desc": "Drop any photo and instantly extract its dominant colours as HEX codes you can copy straight into your design tool. Free browser tool. No sign-up required.",
    "related": [
      "meme",
      "html2img",
      "qrcode"
    ],
    "tip": "Choose a reference photo. Copy the colour codes for your design and check contrast before using them for text."
  },
  "mergePdf": {
    "title": "Merge PDFs Online | Proofsheet",
    "slug": "merge-pdf",
    "desc": "Combine multiple PDF files into a single document instantly in your browser. Free browser tool. No sign-up required.",
    "related": [
      "imgToPdf",
      "splitPdf",
      "rotatePdf"
    ],
    "tip": "Add the PDFs in reading order. Check the file sequence and save the combined document."
  },
  "imgToPdf": {
    "title": "Images to PDF Online | Proofsheet",
    "slug": "images-to-pdf",
    "desc": "Convert a batch of JPG or PNG images into a single, multi-page PDF. Free browser tool. No sign-up required.",
    "related": [
      "mergePdf",
      "splitPdf",
      "rotatePdf"
    ],
    "tip": "Add the images in page order and check orientation before exporting the document."
  },
  "splitPdf": {
    "title": "Split PDF Online | Proofsheet",
    "slug": "split-pdf",
    "desc": "Pull a page range out of a PDF, or break every page out into its own separate file. Free browser tool. No sign-up required.",
    "related": [
      "mergePdf",
      "imgToPdf",
      "rotatePdf"
    ],
    "tip": "Select the pages you need or split every page. Verify the first and last page of your selection."
  },
  "rotatePdf": {
    "title": "Rotate PDF Online | Proofsheet",
    "slug": "rotate-pdf",
    "desc": "Rotate every page in a PDF by 90°, 180°, or 270°, all at once. Free browser tool. No sign-up required.",
    "related": [
      "mergePdf",
      "imgToPdf",
      "splitPdf"
    ],
    "tip": "Choose a rotation angle and check the resulting orientation before sharing the PDF."
  },
  "pdfToJpg": {
    "title": "PDF to JPG Online | Proofsheet",
    "slug": "pdf-to-jpg",
    "desc": "Convert every page of a PDF into a high-quality JPG image, downloaded as a zip. Free browser tool. No sign-up required.",
    "related": [
      "mergePdf",
      "imgToPdf",
      "splitPdf"
    ],
    "tip": "Select a PDF and set the output quality. Larger pages use more memory, so split long documents first."
  },
  "watermarkPdf": {
    "title": "Watermark PDF Online | Proofsheet",
    "slug": "watermark-pdf",
    "desc": "Stamp text across every page of a PDF — position, size, opacity and rotation all adjustable. Free browser tool. No sign-up required.",
    "related": [
      "mergePdf",
      "imgToPdf",
      "splitPdf"
    ],
    "tip": "Set the watermark text and opacity. Check a page with dense text to make sure it remains readable."
  },
  "cropPdf": {
    "title": "Crop PDF Online | Proofsheet",
    "slug": "crop-pdf",
    "desc": "Draw cutout regions once and apply them to every page — perfect for splitting shipping-label sheets. Free browser tool. No sign-up required.",
    "related": [
      "mergePdf",
      "imgToPdf",
      "splitPdf"
    ],
    "tip": "Draw a region inside the page and check its position across pages. Use Redact PDF for sensitive text."
  },
  "compressPdf": {
    "title": "Compress PDF Online | Proofsheet",
    "slug": "compress-pdf",
    "desc": "Shrink scanned or image-heavy PDFs down to a fraction of the size, with three quality presets. Free browser tool. No sign-up required.",
    "related": [
      "mergePdf",
      "imgToPdf",
      "splitPdf"
    ],
    "tip": "Use a copy of the document. Compare the resulting size and check the smallest text for readability."
  },
  "organizePdf": {
    "title": "Organize PDF Online | Proofsheet",
    "slug": "organize-pdf",
    "desc": "Reorder, rotate, delete, or number the pages in a PDF using a visual page grid, then export. Free browser tool. No sign-up required.",
    "related": [
      "mergePdf",
      "imgToPdf",
      "splitPdf"
    ],
    "tip": "Review the page thumbnails and reorder, rotate or remove pages. Check the final sequence before exporting."
  },
  "signPdf": {
    "title": "Sign PDF Online | Proofsheet",
    "slug": "sign-pdf",
    "desc": "Draw your signature and drop it onto the last page — or every page — of a PDF. Free browser tool. No sign-up required.",
    "related": [
      "mergePdf",
      "imgToPdf",
      "splitPdf"
    ],
    "tip": "Draw your signature and position it on the last page. This adds a visual signature only."
  },
  "pageNumbersPdf": {
    "title": "Page Numbers Online | Proofsheet",
    "slug": "pdf-page-numbers",
    "desc": "Stamp page numbers onto every page of a PDF — pick the position, starting number and format. Free browser tool. No sign-up required.",
    "related": [
      "mergePdf",
      "imgToPdf",
      "splitPdf"
    ],
    "tip": "Choose a position and numbering style. Check that the numbers clear existing headers and footers."
  },
  "redactPdf": {
    "title": "Redact PDF Online | Proofsheet",
    "slug": "redact-pdf",
    "desc": "Draw black-out boxes over sensitive text or images and permanently flatten the page so nothing can be recovered. Free browser tool. No sign-up required.",
    "related": [
      "mergePdf",
      "imgToPdf",
      "splitPdf"
    ],
    "tip": "Mark each sensitive area and export a flattened copy. Review all pages visually before sharing."
  },
  "nykaaPdf": {
    "title": "Nykaa Label Cleaner Online | Proofsheet",
    "slug": "nykaa-label-cleaner",
    "desc": "Removes Nykaa shipping invoices and moves orders with 2 or more of the same product to the end. Free browser tool. No sign-up required.",
    "related": [
      "manifest",
      "awb",
      "organizePdf"
    ],
    "tip": "Use a text-based Nykaa PDF. Compare the original page numbers with the proposed output, especially flagged quantities, then preview the cleaned PDF before printing."
  },
  "editPdf": {
    "title": "Edit PDF Online | Proofsheet",
    "slug": "edit-pdf",
    "desc": "Click existing text to change it, or add brand-new text anywhere — full control over font, size, bold/italic and colour. Free browser tool. No sign-up required.",
    "related": [
      "mergePdf",
      "imgToPdf",
      "splitPdf"
    ],
    "tip": "Select a text area or add text. Use Redact PDF to remove sensitive information, as visual edits may leave original content behind."
  }
};
const dependencies={
  "JsBarcode": "https://cdnjs.cloudflare.com/ajax/libs/jsbarcode/3.11.6/JsBarcode.all.min.js",
  "JSZip": "https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js",
  "html2canvas": "https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js",
  "PDFLib": "https://unpkg.com/pdf-lib@1.17.1/dist/pdf-lib.min.js",
  "pdfjsLib": "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js"
};
