import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Mic2, Sparkles, Zap, Globe, Download, Layers } from 'lucide-react';

const LandingPage = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: <Mic2 className="w-8 h-8" />,
      title: "Giọng Nói Tự Nhiên",
      description: "Chuyển đổi văn bản thành giọng nói TikTok chất lượng cao với nhiều giọng tiếng Việt"
    },
    {
      icon: <Layers className="w-8 h-8" />,
      title: "Xử Lý Hàng Loạt",
      description: "Tạo nhiều audio cùng lúc, tiết kiệm thời gian và tăng hiệu suất làm việc"
    },
    {
      icon: <Zap className="w-8 h-8" />,
      title: "Tùy Chỉnh Speed & Pitch",
      description: "Điều chỉnh tốc độ và cao độ giọng nói theo ý muốn"
    },
    {
      icon: <Download className="w-8 h-8" />,
      title: "Tải Xuống MP3",
      description: "Download audio định dạng MP3 chất lượng cao, sẵn sàng sử dụng"
    },
    {
      icon: <Globe className="w-8 h-8" />,
      title: "100% Tiếng Việt",
      description: "Hỗ trợ đầy đủ giọng nói tiếng Việt từ Bắc đến Nam"
    },
    {
      icon: <Sparkles className="w-8 h-8" />,
      title: "Giao Diện Hiện Đại",
      description: "Thiết kế chuyên nghiệp, dễ sử dụng và trải nghiệm mượt mà"
    }
  ];

  return (
    <div className="landing-page">
      {/* Hero Section */}
      <section className="hero-section relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Background Effects */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#0a0e1a] via-[#1a1f35] to-[#0a0e1a]" />
        <div className="absolute inset-0">
          <div className="absolute top-20 left-20 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-20 right-20 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        </div>

        {/* Content */}
        <div className="relative z-10 max-w-7xl mx-auto px-6 py-20 text-center">
          <div className="animate-fade-in-up">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-cyan-500/20 to-blue-500/20 border border-cyan-500/30 mb-8">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              <span className="text-sm font-medium text-cyan-300">Siêu Vip Pro Edition</span>
            </div>
            
            <h1 className="text-6xl md:text-8xl font-bold mb-6 bg-gradient-to-r from-cyan-400 via-blue-400 to-cyan-300 bg-clip-text text-transparent" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
              TikTok TTS
            </h1>
            
            <p className="text-xl md:text-2xl text-gray-300 mb-12 max-w-3xl mx-auto leading-relaxed">
              Công cụ chuyển văn bản thành giọng nói TikTok chuyên nghiệp.
              <br />
              <span className="text-cyan-400 font-semibold">Nhanh chóng • Chất lượng cao • Dễ sử dụng</span>
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Button
                data-testid="get-started-btn"
                onClick={() => navigate('/studio')}
                className="px-8 py-6 text-lg font-semibold rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white border-0 shadow-lg shadow-cyan-500/50 hover:shadow-cyan-500/70 hover:scale-105"
              >
                <Mic2 className="w-5 h-5 mr-2" />
                Bắt Đầu Ngay
              </Button>
              
              <Button
                variant="outline"
                onClick={() => document.getElementById('features').scrollIntoView({ behavior: 'smooth' })}
                className="px-8 py-6 text-lg font-semibold rounded-full bg-transparent border-2 border-cyan-500/50 text-cyan-400 hover:bg-cyan-500/10 hover:border-cyan-400"
              >
                Khám Phá Tính Năng
              </Button>
            </div>
          </div>

          {/* Floating Elements */}
          <div className="mt-20 relative h-64">
            <div className="absolute top-0 left-1/4 animate-float">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-500/30 to-blue-500/30 backdrop-blur-sm border border-cyan-500/50 flex items-center justify-center">
                <Mic2 className="w-8 h-8 text-cyan-400" />
              </div>
            </div>
            <div className="absolute top-10 right-1/4 animate-float" style={{ animationDelay: '0.5s' }}>
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500/30 to-cyan-500/30 backdrop-blur-sm border border-blue-500/50 flex items-center justify-center">
                <Zap className="w-8 h-8 text-blue-400" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-[#0a0e1a] via-[#141827] to-[#0a0e1a]" />
        
        <div className="relative z-10 max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
              Tính Năng Nổi Bật
            </h2>
            <p className="text-lg text-gray-400 max-w-2xl mx-auto">
              Mọi công cụ bạn cần để tạo audio TikTok chuyên nghiệp
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <div
                key={index}
                className="group p-8 rounded-2xl bg-gradient-to-br from-[#1a1f35]/50 to-[#0f1320]/50 backdrop-blur-sm border border-gray-800/50 hover:border-cyan-500/50 hover:shadow-lg hover:shadow-cyan-500/20"
                style={{
                  animation: `fadeInUp 0.6s ease-out ${index * 0.1}s forwards`,
                  opacity: 0
                }}
              >
                <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-cyan-500/20 to-blue-500/20 flex items-center justify-center mb-6 group-hover:scale-110 text-cyan-400">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold mb-3 text-white">{feature.title}</h3>
                <p className="text-gray-400 leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 relative">
        <div className="absolute inset-0 bg-gradient-to-br from-[#0a0e1a] to-[#1a1f35]" />
        
        <div className="relative z-10 max-w-4xl mx-auto px-6 text-center">
          <div className="p-12 rounded-3xl bg-gradient-to-br from-cyan-500/10 to-blue-500/10 backdrop-blur-xl border border-cyan-500/30">
            <Sparkles className="w-16 h-16 mx-auto mb-6 text-cyan-400 animate-pulse" />
            <h2 className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
              Sẵn Sàng Tạo Audio?
            </h2>
            <p className="text-lg text-gray-300 mb-8 max-w-2xl mx-auto">
              Bắt đầu chuyển đổi văn bản thành giọng nói TikTok chuyên nghiệp ngay bây giờ.
              Hoàn toàn miễn phí và không giới hạn!
            </p>
            <Button
              data-testid="cta-start-btn"
              onClick={() => navigate('/studio')}
              className="px-10 py-6 text-xl font-semibold rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white border-0 shadow-xl shadow-cyan-500/50 hover:shadow-cyan-500/70 hover:scale-105"
            >
              <Mic2 className="w-6 h-6 mr-2" />
              Bắt Đầu Ngay
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t border-gray-800/50 bg-[#0a0e1a]">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <p className="text-gray-500">
            © 2025 TikTok TTS Studio. Made with ❤️ by Emergent
          </p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;