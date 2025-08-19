import { BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Landing() {
  return (
    <div className="relative z-10 min-h-screen flex items-center justify-center">
      <div className="max-w-4xl mx-auto px-6 text-center">
        <div className="mb-12">
          <div className="w-24 h-24 mx-auto mb-8 bg-gradient-to-br from-mystical-500 to-ethereal-400 rounded-full flex items-center justify-center mystical-glow animate-pulse-glow">
            <BookOpen className="text-white text-4xl" />
          </div>
          
          <h1 className="text-7xl font-serif font-bold mb-6 bg-gradient-to-r from-ethereal-300 via-mystical-400 to-golden-400 bg-clip-text text-transparent">
            The Athenaeum
          </h1>
          
          <p className="text-2xl text-cosmic-300 mb-8">
            Jakintza Ruha Spiritual Academy
          </p>
          
          <p className="text-xl text-cosmic-400 max-w-3xl mx-auto leading-relaxed mb-12">
            Where wisdom becomes magic. Enter the cosmic library-school that bridges memory and vision, 
            ancestry and transcendence. Begin your journey through the sacred curriculum of spiritual remembrance.
          </p>
          
          <div className="space-y-6">
            <h2 className="text-3xl font-serif font-bold text-ethereal-300 mb-6">
              Two Sacred Wings Await You
            </h2>
            
            <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto mb-12">
              <div className="crystal-border rounded-3xl p-8 bg-cosmic-800/50 backdrop-blur-sm">
                <h3 className="text-2xl font-serif font-bold text-mystical-300 mb-4">
                  Sanctum of Hidden Echoes
                </h3>
                <p className="text-cosmic-400 mb-4">West Wing</p>
                <p className="text-cosmic-300 leading-relaxed">
                  Memory, lineage, history, and the deep ancestral archive. 
                  Reclaim what was forgotten and heal the patterns of the past.
                </p>
              </div>
              
              <div className="crystal-border rounded-3xl p-8 bg-cosmic-800/50 backdrop-blur-sm">
                <h3 className="text-2xl font-serif font-bold text-ethereal-300 mb-4">
                  Orrery of Obscured Realms
                </h3>
                <p className="text-cosmic-400 mb-4">East Wing</p>
                <p className="text-cosmic-300 leading-relaxed">
                  The cosmic, the future, mapping unseen worlds. 
                  Chart new territories and prepare for ascension.
                </p>
              </div>
            </div>
            
            <Button 
              onClick={() => window.location.href = '/api/login'}
              className="bg-gradient-to-r from-mystical-600 to-ethereal-600 hover:from-mystical-500 hover:to-ethereal-500 text-white font-semibold py-4 px-8 rounded-xl text-lg transition-all duration-300 transform hover:scale-105 mystical-glow"
            >
              Enter the Athenaeum
            </Button>
            
            <p className="text-sm text-cosmic-500">
              Begin your journey as a Neophyte and ascend to Archon mastery
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
