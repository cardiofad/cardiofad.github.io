/* Fill in these values when the final assets/URLs are ready. Paths are relative to index.html.
   Empty values intentionally render placeholders and make no media requests. */
window.CARDIOFAD = {
  paperUrl: "https://arxiv.org/pdf/2610.19050",
  arxivUrl: "https://arxiv.org/abs/2610.19050",
  bibtex: `@inproceedings{
liu2026focus,
title={Focus, Align, and Diffuse: Time-Series-Aware Keyframe Diffusion for Cardiac Dynamic Synthesis from Sparse Observations},
author={Junkai Liu and Haofan Wu and Nay Aung and Joao A. C. Lima and Steffen E. Petersen and Le Zhang},
booktitle={The Fortieth Annual Conference on Neural Information Processing Systems},
year={2026},
}`,
  // Optional: replace the explicitly labeled Scholar search with a verified personal profile.
  limaScholarUrl: "",
  images: {
    teaser: "static/images/teaser.png",     // e.g. "static/images/teaser.png"             (Figure 1)
    framework: "static/images/framework.png",  // e.g. "static/images/framework.png"          (Figure 2)
    table1: "static/images/table-1.png",     // e.g. "static/images/table-1.png"
    table2: "static/images/table-2.png",     // e.g. "static/images/table-2.png"
    fig3: "static/images/qualitative-1.png",       // e.g. "static/images/figure-3.png"
    fig11: "static/images/qualitative-2.png",      // e.g. "static/images/figure-11.png"
    fig12: "static/images/qualitative-3.png"       // e.g. "static/images/figure-12.png"
  },
  videos: {
    // Each row below is one example: Original (GT) on the left, Synthetic on the right.
    // Example: { original: "static/videos/cmr-01-gt.mp4", synthetic: "static/videos/cmr-01-synthetic.mp4" }
    cmr: [
      // Source frame/depth indices are zero-based. Keep depths 01–11, excluding padded edges.
      // Labels retain the original 13-slice coordinates; observed images are exact decoded GT frames.
      {
        task: "Volume2Seq", sliceDirectory: "static/videos/CMR/slices/UKBB/ukbb_case_001",
        sliceCount: 13, minSlice: 1, maxSlice: 11, defaultSlice: 6,
        observed: { type: "volume", frame: 18, directory: "static/images/CMR/observed/ukbb_case_001/frame_18" }
      },
      {
        task: "Volume2Seq", sliceDirectory: "static/videos/CMR/slices/UKBB/ukbb_case_002",
        sliceCount: 13, minSlice: 1, maxSlice: 11, defaultSlice: 6,
        observed: { type: "volume", frame: 29, directory: "static/images/CMR/observed/ukbb_case_002/frame_29" }
      },
      {
        task: "Volume2Seq", sliceDirectory: "static/videos/CMR/slices/UKBB/ukbb_case_003",
        sliceCount: 13, minSlice: 1, maxSlice: 11, defaultSlice: 6,
        observed: { type: "volume", frame: 7, directory: "static/images/CMR/observed/ukbb_case_003/frame_07" }
      },
      {
        task: "Volume2Seq", sliceDirectory: "static/videos/CMR/slices/UKBB/ukbb_case_004",
        sliceCount: 13, minSlice: 1, maxSlice: 11, defaultSlice: 6,
        observed: { type: "volume", frame: 44, directory: "static/images/CMR/observed/ukbb_case_004/frame_44" }
      },
      {
        task: "Slice2Seq", sliceDirectory: "static/videos/CMR/slices/UKBB/ukbb_case_005",
        sliceCount: 13, minSlice: 1, maxSlice: 11, defaultSlice: 6,
        observed: { type: "slice", frame: 34, depth: 4, directory: "static/images/CMR/observed/ukbb_case_005/frame_34" }
      },
      {
        task: "Slice2Seq", sliceDirectory: "static/videos/CMR/slices/UKBB/ukbb_case_006",
        sliceCount: 13, minSlice: 1, maxSlice: 11, defaultSlice: 6,
        observed: { type: "slice", frame: 5, depth: 2, directory: "static/images/CMR/observed/ukbb_case_006/frame_05" }
      },
      {
        task: "Slice2Seq", sliceDirectory: "static/videos/CMR/slices/UKBB/ukbb_case_007",
        sliceCount: 13, minSlice: 1, maxSlice: 11, defaultSlice: 6,
        observed: { type: "slice", frame: 41, depth: 7, directory: "static/images/CMR/observed/ukbb_case_007/frame_41" }
      },
      {
        task: "Slice2Seq", sliceDirectory: "static/videos/CMR/slices/UKBB/ukbb_case_008",
        sliceCount: 13, minSlice: 1, maxSlice: 11, defaultSlice: 6,
        observed: { type: "slice", frame: 26, depth: 10, directory: "static/images/CMR/observed/ukbb_case_008/frame_26" }
      }
    ],
    echo: [
      {
        original: "static/videos/ECHO/0X100CF05D141FF143_GT.mp4", synthetic: "static/videos/ECHO/0X100CF05D141FF143.mp4",
        frameCount: 125, observed: { type: "frame", frame: 74, image: "static/images/ECHO/observed/0X100CF05D141FF143/frame_074.png" }
      },
      {
        original: "static/videos/ECHO/0X100E3B8D3280BEC5_GT.mp4", synthetic: "static/videos/ECHO/0X100E3B8D3280BEC5.mp4",
        frameCount: 125, observed: { type: "frame", frame: 30, image: "static/images/ECHO/observed/0X100E3B8D3280BEC5/frame_030.png" }
      },
      {
        original: "static/videos/ECHO/0X100E491B3CD58DE2_GT.mp4", synthetic: "static/videos/ECHO/0X100E491B3CD58DE2.mp4",
        frameCount: 125, observed: { type: "frame", frame: 102, image: "static/images/ECHO/observed/0X100E491B3CD58DE2/frame_102.png" }
      },
      {
        original: "static/videos/ECHO/0X100F044876B98F90_GT.mp4", synthetic: "static/videos/ECHO/0X100F044876B98F90.mp4",
        frameCount: 125, observed: { type: "frame", frame: 68, image: "static/images/ECHO/observed/0X100F044876B98F90/frame_068.png" }
      },
      {
        original: "static/videos/ECHO/0X101C388397F66EDB_GT.mp4", synthetic: "static/videos/ECHO/0X101C388397F66EDB.mp4",
        frameCount: 125, observed: { type: "frame", frame: 49, image: "static/images/ECHO/observed/0X101C388397F66EDB/frame_049.png" }
      },
      {
        original: "static/videos/ECHO/0X101CFC9C5351DCBE_GT.mp4", synthetic: "static/videos/ECHO/0X101CFC9C5351DCBE.mp4",
        frameCount: 125, observed: { type: "frame", frame: 88, image: "static/images/ECHO/observed/0X101CFC9C5351DCBE/frame_088.png" }
      }
    ]
  }
};
