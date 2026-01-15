(async () => {
    const imagemin = await import("imagemin");
    const imageminPngquant = await import("imagemin-pngquant");
  
    await imagemin.default(["uploads/*.{jpg,png}"], {
      destination: "compressed",
      plugins: [imageminPngquant.default({ quality: [0.6, 0.8] })],
    });
  
    console.log("✅ Images optimized successfully!");
  })();
  