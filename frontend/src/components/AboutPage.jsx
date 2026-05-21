import React from "react";
import { Cpu, Layers, GitCommit, GitPullRequest, ArrowDown, ArrowUp } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="min-h-[calc(100vh-80px)] bg-radiology-darkest p-6 max-w-5xl mx-auto space-y-12 pb-16">
      
      {/* Page Header */}
      <div className="border-b border-radiology-border pb-4">
        <h2 className="text-2xl font-bold font-mono text-white flex items-center gap-2">
          <Cpu className="w-6 h-6 text-radiology-cyan" /> DEEP LEARNING MODEL PIPELINE
        </h2>
        <p className="text-xs text-gray-500 font-mono tracking-widest uppercase mt-1">
          TECHNICAL ARCHITECTURES FOR CLASSIFICATION & SEGMENTATION
        </p>
      </div>

      {/* Grid of Architectures */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* VGG16 Classifier Card */}
        <div className="bg-radiology-dark border border-radiology-border rounded-lg p-6 shadow-xl relative overflow-hidden flex flex-col">
          {/* Neon backdrop */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />
          
          <div className="flex items-center gap-2.5 mb-6 border-b border-radiology-border pb-3">
            <div className="p-2 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-white font-mono font-bold text-base">VGG16 Classifier Pipeline</h3>
              <p className="text-[10px] text-gray-500 font-mono">CLASSIFICATION NETWORK (NORMAL + 3 CANCERS)</p>
            </div>
          </div>

          <p className="text-xs text-gray-400 leading-relaxed mb-6 font-sans">
            VGG16 serves as our classifier backbone. Using a pre-trained ImageNet feature extractor, the base weights are frozen, feeding into custom dense classification blocks to identify subtypes with high specificity.
          </p>

          {/* VGG16 CSS Flowchart */}
          <div className="flex-1 flex flex-col items-center gap-2 py-4 bg-radiology-darkest/50 rounded border border-radiology-border/60 p-4 font-mono text-xs text-center">
            
            <div className="w-full max-w-[240px] p-2 bg-radiology-panel border border-radiology-border text-white rounded">
              Input Volume: <span className="text-radiology-cyan font-bold">224 x 224 x 3</span>
            </div>

            <ArrowDown className="w-4 h-4 text-gray-500 animate-bounce" />

            <div className="w-full max-w-[240px] p-2 bg-indigo-950/40 border border-indigo-500/40 text-indigo-300 rounded">
              Frozen VGG16 Backbone
              <div className="text-[10px] text-gray-500 mt-0.5">Feature Extraction layers</div>
            </div>

            <ArrowDown className="w-4 h-4 text-gray-500" />

            <div className="w-full max-w-[240px] p-2 bg-radiology-panel border border-radiology-border text-white rounded">
              Global Average Pooling
              <div className="text-[10px] text-gray-500 mt-0.5">Shape: (None, 512)</div>
            </div>

            <ArrowDown className="w-4 h-4 text-gray-500" />

            <div className="w-full max-w-[240px] p-2 bg-radiology-panel border border-radiology-border text-white rounded">
              Dense Layer
              <div className="text-[10px] text-gray-500 mt-0.5">256 units + ReLU Activation</div>
            </div>

            <ArrowDown className="w-4 h-4 text-gray-500" />

            <div className="w-full max-w-[240px] p-2 bg-amber-950/20 border border-amber-500/30 text-amber-400 rounded">
              Dropout Layer (0.5)
              <div className="text-[10px] text-gray-500 mt-0.5">Reduces overfitting</div>
            </div>

            <ArrowDown className="w-4 h-4 text-gray-500 animate-bounce" />

            <div className="w-full max-w-[240px] p-2.5 bg-indigo-500/20 border border-indigo-400 text-white rounded shadow-neon-cyan">
              Dense Softmax Output
              <div className="text-[10px] text-radiology-cyan font-bold mt-0.5">4 Subtype Class Probabilities</div>
            </div>

          </div>
        </div>

        {/* U-Net Segmenter Card */}
        <div className="bg-radiology-dark border border-radiology-border rounded-lg p-6 shadow-xl relative overflow-hidden flex flex-col">
          {/* Neon backdrop */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-radiology-rose/5 rounded-full blur-3xl pointer-events-none" />
          
          <div className="flex items-center gap-2.5 mb-6 border-b border-radiology-border pb-3">
            <div className="p-2 rounded bg-radiology-rose/10 text-radiology-rose border border-radiology-rose/20">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-white font-mono font-bold text-base">U-Net Segmenter</h3>
              <p className="text-[10px] text-gray-500 font-mono">TUMOR BOUNDARY PIXEL-MAPPING PIPELINE</p>
            </div>
          </div>

          <p className="text-xs text-gray-400 leading-relaxed mb-6 font-sans">
            The segmentation model uses a U-Net encoder-decoder structure. Contracting blocks extract structural semantics, while expanding paths upsample and concatenate high-resolution features via skip connections to preserve exact spatial details.
          </p>

          {/* U-Net CSS Layout */}
          <div className="flex-1 bg-radiology-darkest/50 rounded border border-radiology-border/60 p-4 font-mono text-[11px] text-center flex flex-col justify-between min-h-[360px]">
            
            {/* Input layer */}
            <div className="p-1.5 bg-radiology-panel border border-radiology-border text-white rounded mx-auto w-48">
              Input Volume: 256x256x3
            </div>

            {/* Encoder / Decoder U-Shape Visualizer */}
            <div className="grid grid-cols-3 gap-1 my-4 relative px-2">
              
              {/* Left Column: Encoder contracting */}
              <div className="flex flex-col gap-3 justify-center items-start text-left">
                <div className="w-full p-1 bg-cyan-950/20 border border-cyan-500/40 text-cyan-400 rounded">
                  Enc Stage 1 (64)
                </div>
                <div className="w-full p-1 bg-cyan-950/30 border border-cyan-500/50 text-cyan-400 rounded">
                  Enc Stage 2 (128)
                </div>
                <div className="w-full p-1 bg-cyan-950/40 border border-cyan-500/60 text-cyan-400 rounded">
                  Enc Stage 3 (256)
                </div>
              </div>

              {/* Middle Column: Skip connections visualizer */}
              <div className="flex flex-col justify-between items-center text-gray-600 text-[10px]">
                <div className="flex items-center gap-1 w-full justify-center text-radiology-cyan">
                  <GitCommit className="w-3.5 h-3.5 animate-pulse" />
                  <span>Skip-1</span>
                  <GitCommit className="w-3.5 h-3.5 animate-pulse" />
                </div>
                <div className="flex items-center gap-1 w-full justify-center text-radiology-cyan">
                  <GitCommit className="w-3.5 h-3.5 animate-pulse" />
                  <span>Skip-2</span>
                  <GitCommit className="w-3.5 h-3.5 animate-pulse" />
                </div>
                <div className="flex items-center gap-1 w-full justify-center text-radiology-cyan">
                  <GitCommit className="w-3.5 h-3.5 animate-pulse" />
                  <span>Skip-3</span>
                  <GitCommit className="w-3.5 h-3.5 animate-pulse" />
                </div>
              </div>

              {/* Right Column: Decoder expanding */}
              <div className="flex flex-col gap-3 justify-center items-end text-right">
                <div className="w-full p-1 bg-indigo-950/20 border border-indigo-500/40 text-indigo-300 rounded">
                  Dec Stage 1 (64)
                </div>
                <div className="w-full p-1 bg-indigo-950/30 border border-indigo-500/50 text-indigo-300 rounded">
                  Dec Stage 2 (128)
                </div>
                <div className="w-full p-1 bg-indigo-950/40 border border-indigo-500/60 text-indigo-300 rounded">
                  Dec Stage 3 (256)
                </div>
              </div>
            </div>

            {/* Bottleneck */}
            <div className="p-1.5 bg-radiology-panel border border-radiology-border text-white rounded mx-auto w-40">
              Bottleneck (512)
            </div>

            <ArrowDown className="w-4 h-4 text-gray-500 mx-auto mt-2" />

            {/* Output layer */}
            <div className="p-2 bg-radiology-rose/20 border border-radiology-rose text-white rounded mx-auto w-48 shadow-neon-rose">
              Sigmoid Output Overlay
              <div className="text-[10px] text-radiology-rose font-bold mt-0.5">1-Channel Prob Mask</div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}
