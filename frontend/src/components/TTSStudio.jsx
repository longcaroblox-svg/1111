import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Slider } from '@/components/ui/slider';
import { Card } from '@/components/ui/card';
import { toast } from 'sonner';
import { 
  Mic2, Download, Play, Pause, Plus, Trash2, ArrowLeft, 
  Loader2, Volume2, Zap, Layers, Home
} from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const TTSStudio = () => {
  const navigate = useNavigate();
  const [voices, setVoices] = useState([]);
  const [selectedVoice, setSelectedVoice] = useState('BV074_streaming');
  const [speed, setSpeed] = useState(1.0);
  const [text, setText] = useState('');
  const [batchTexts, setBatchTexts] = useState(['', '', '']);
  const [loading, setLoading] = useState(false);
  const [currentAudio, setCurrentAudio] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [history, setHistory] = useState([]);
  const [activeTab, setActiveTab] = useState('single');
  const audioRef = useRef(new Audio());

  useEffect(() => {
    fetchVoices();
    fetchHistory();
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    
    const handleEnded = () => setIsPlaying(false);
    const handlePause = () => setIsPlaying(false);
    const handlePlay = () => setIsPlaying(true);
    
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('play', handlePlay);
    
    return () => {
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('play', handlePlay);
    };
  }, []);

  const fetchVoices = async () => {
    try {
      const response = await axios.get(`${API}/voices`);
      setVoices(response.data.voices);
    } catch (error) {
      console.error('Failed to fetch voices:', error);
      toast.error('Không thể tải danh sách giọng nói');
    }
  };

  const fetchHistory = async () => {
    try {
      const response = await axios.get(`${API}/history`);
      setHistory(response.data);
    } catch (error) {
      console.error('Failed to fetch history:', error);
    }
  };

  const generateSingleTTS = async () => {
    if (!text.trim()) {
      toast.error('Vui lòng nhập văn bản');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${API}/tts`, {
        text: text,
        voice_id: selectedVoice,
        speed: speed
      });

      const audioData = response.data;
      setCurrentAudio(audioData);
      
      // Auto play
      audioRef.current.src = `${BACKEND_URL}${audioData.file_url}`;
      audioRef.current.play();
      
      toast.success('Tạo audio thành công!');
      fetchHistory();
    } catch (error) {
      console.error('TTS generation failed:', error);
      toast.error(error.response?.data?.detail || 'Không thể tạo audio');
    } finally {
      setLoading(false);
    }
  };

  const generateBatchTTS = async () => {
    const validTexts = batchTexts.filter(t => t.trim());
    
    if (validTexts.length === 0) {
      toast.error('Vui lòng nhập ít nhất 1 văn bản');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${API}/tts/batch`, {
        texts: validTexts,
        voice_id: selectedVoice,
        speed: speed
      });

      const batchData = response.data;
      toast.success(`Đã tạo ${batchData.total} audio thành công!`);
      
      // Play first audio
      if (batchData.audios.length > 0) {
        const firstAudio = batchData.audios[0];
        setCurrentAudio(firstAudio);
        audioRef.current.src = `${BACKEND_URL}${firstAudio.file_url}`;
        audioRef.current.play();
      }
      
      fetchHistory();
    } catch (error) {
      console.error('Batch TTS generation failed:', error);
      toast.error(error.response?.data?.detail || 'Không thể tạo audio hàng loạt');
    } finally {
      setLoading(false);
    }
  };

  const togglePlayPause = () => {
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
  };

  const downloadAudio = (audioData) => {
    const link = document.createElement('a');
    link.href = `${BACKEND_URL}${audioData.file_url}`;
    link.download = audioData.filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Đang tải xuống...');
  };

  const addBatchTextField = () => {
    setBatchTexts([...batchTexts, '']);
  };

  const removeBatchTextField = (index) => {
    setBatchTexts(batchTexts.filter((_, i) => i !== index));
  };

  const updateBatchText = (index, value) => {
    const newTexts = [...batchTexts];
    newTexts[index] = value;
    setBatchTexts(newTexts);
  };

  const playHistoryAudio = (audioData) => {
    setCurrentAudio(audioData);
    audioRef.current.src = `${BACKEND_URL}${audioData.file_url}`;
    audioRef.current.play();
  };

  return (
    <div className="tts-studio min-h-screen bg-gradient-to-br from-[#0a0e1a] via-[#1a1f35] to-[#0a0e1a]">
      {/* Header */}
      <header className="border-b border-gray-800/50 backdrop-blur-xl bg-[#0a0e1a]/80 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              onClick={() => navigate('/')}
              className="text-gray-400 hover:text-cyan-400"
              data-testid="back-to-home-btn"
            >
              <ArrowLeft className="w-5 h-5 mr-2" />
              Trang Chủ
            </Button>
            <div className="h-6 w-px bg-gray-700" />
            <h1 className="text-2xl font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
              TTS Studio
            </h1>
          </div>
          
          <div className="flex items-center gap-2">
            <div className="px-4 py-2 rounded-full bg-gradient-to-r from-cyan-500/20 to-blue-500/20 border border-cyan-500/30">
              <span className="text-sm font-medium text-cyan-300">Siêu Vip Pro</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Panel - TTS Generator */}
          <div className="lg:col-span-2 space-y-6">
            {/* Mode Tabs */}
            <Card className="p-6 bg-[#1a1f35]/50 backdrop-blur-sm border-gray-800/50">
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="grid w-full grid-cols-2 bg-[#0f1320] border border-gray-800">
                  <TabsTrigger 
                    value="single" 
                    data-testid="single-mode-tab"
                    className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-cyan-500 data-[state=active]:to-blue-600 data-[state=active]:text-white"
                  >
                    <Mic2 className="w-4 h-4 mr-2" />
                    Đơn Lẻ
                  </TabsTrigger>
                  <TabsTrigger 
                    value="batch"
                    data-testid="batch-mode-tab"
                    className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-cyan-500 data-[state=active]:to-blue-600 data-[state=active]:text-white"
                  >
                    <Layers className="w-4 h-4 mr-2" />
                    Hàng Loạt
                  </TabsTrigger>
                </TabsList>

                {/* Single Mode */}
                <TabsContent value="single" className="space-y-6 mt-6">
                  <div>
                    <label className="text-sm font-medium text-gray-300 mb-2 block">
                      Văn Bản
                    </label>
                    <Textarea
                      data-testid="single-text-input"
                      value={text}
                      onChange={(e) => setText(e.target.value)}
                      placeholder="Nhập văn bản bạn muốn chuyển thành giọng nói..."
                      className="min-h-[200px] bg-[#0f1320] border-gray-800 text-white placeholder:text-gray-500 focus:border-cyan-500 resize-none"
                    />
                  </div>
                </TabsContent>

                {/* Batch Mode */}
                <TabsContent value="batch" className="space-y-6 mt-6">
                  <div className="space-y-3">
                    {batchTexts.map((text, index) => (
                      <div key={index} className="flex gap-2">
                        <Textarea
                          data-testid={`batch-text-input-${index}`}
                          value={text}
                          onChange={(e) => updateBatchText(index, e.target.value)}
                          placeholder={`Văn bản ${index + 1}...`}
                          className="flex-1 min-h-[80px] bg-[#0f1320] border-gray-800 text-white placeholder:text-gray-500 focus:border-cyan-500 resize-none"
                        />
                        {batchTexts.length > 1 && (
                          <Button
                            variant="ghost"
                            onClick={() => removeBatchTextField(index)}
                            className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
                            data-testid={`remove-batch-text-${index}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    ))}
                    
                    <Button
                      variant="outline"
                      onClick={addBatchTextField}
                      className="w-full border-dashed border-gray-700 hover:border-cyan-500 hover:bg-cyan-500/10 text-gray-400 hover:text-cyan-400"
                      data-testid="add-batch-text-btn"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Thêm Văn Bản
                    </Button>
                  </div>
                </TabsContent>
              </Tabs>

              {/* Voice & Controls */}
              <div className="mt-6 space-y-6">
                {/* Voice Selection */}
                <div>
                  <label className="text-sm font-medium text-gray-300 mb-2 block">
                    Giọng Nói
                  </label>
                  <Select value={selectedVoice} onValueChange={setSelectedVoice}>
                    <SelectTrigger 
                      data-testid="voice-select"
                      className="bg-[#0f1320] border-gray-800 text-white"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-[#1a1f35] border-gray-800">
                      {voices.map((voice) => (
                        <SelectItem 
                          key={voice.id} 
                          value={voice.id}
                          className="text-white hover:bg-cyan-500/20"
                        >
                          {voice.name} ({voice.gender === 'female' ? 'Nữ' : 'Nam'})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Speed Control */}
                <div>
                  <label className="text-sm font-medium text-gray-300 mb-2 flex items-center justify-between">
                    <span className="flex items-center gap-2">
                      <Zap className="w-4 h-4 text-cyan-400" />
                      Tốc Độ
                    </span>
                    <span className="text-cyan-400 font-mono">{speed.toFixed(1)}x</span>
                  </label>
                  <Slider
                    data-testid="speed-slider"
                    value={[speed]}
                    onValueChange={(values) => setSpeed(values[0])}
                    min={0.5}
                    max={2.0}
                    step={0.1}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <span>0.5x (Chậm)</span>
                    <span>2.0x (Nhanh)</span>
                  </div>
                </div>

                {/* Generate Button */}
                <Button
                  data-testid="generate-btn"
                  onClick={activeTab === 'single' ? generateSingleTTS : generateBatchTTS}
                  disabled={loading}
                  className="w-full py-6 text-lg font-semibold rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white border-0 shadow-lg shadow-cyan-500/30 hover:scale-105"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Đang Tạo...
                    </>
                  ) : (
                    <>
                      <Mic2 className="w-5 h-5 mr-2" />
                      {activeTab === 'single' ? 'Tạo Giọng Nói' : 'Tạo Hàng Loạt'}
                    </>
                  )}
                </Button>
              </div>
            </Card>

            {/* Current Audio Player */}
            {currentAudio && (
              <Card className="p-6 bg-gradient-to-br from-cyan-500/10 to-blue-500/10 backdrop-blur-sm border-cyan-500/30">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-1">Audio Đang Phát</h3>
                    <p className="text-sm text-gray-400">{currentAudio.voice_name}</p>
                  </div>
                  <Button
                    onClick={togglePlayPause}
                    className="w-12 h-12 rounded-full bg-cyan-500 hover:bg-cyan-400 text-white shadow-lg shadow-cyan-500/50"
                    data-testid="play-pause-btn"
                  >
                    {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
                  </Button>
                </div>
                
                <p className="text-sm text-gray-300 mb-4 line-clamp-2">{currentAudio.text}</p>
                
                <Button
                  onClick={() => downloadAudio(currentAudio)}
                  variant="outline"
                  className="w-full border-cyan-500/50 text-cyan-400 hover:bg-cyan-500/10 hover:border-cyan-400"
                  data-testid="download-current-btn"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Tải Xuống MP3
                </Button>
              </Card>
            )}
          </div>

          {/* Right Panel - History */}
          <div className="lg:col-span-1">
            <Card className="p-6 bg-[#1a1f35]/50 backdrop-blur-sm border-gray-800/50 sticky top-24">
              <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                <Volume2 className="w-5 h-5 text-cyan-400" />
                Lịch Sử
              </h2>
              
              <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2">
                {history.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <Mic2 className="w-12 h-12 mx-auto mb-3 opacity-30" />
                    <p className="text-sm">Chưa có audio nào</p>
                  </div>
                ) : (
                  history.map((audio, index) => (
                    <div
                      key={audio.id}
                      data-testid={`history-item-${index}`}
                      className="p-4 rounded-lg bg-[#0f1320] border border-gray-800 hover:border-cyan-500/50 hover:bg-[#141827] cursor-pointer group"
                      onClick={() => playHistoryAudio(audio)}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <span className="text-xs font-medium text-cyan-400">{audio.voice_name}</span>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            downloadAudio(audio);
                          }}
                          className="opacity-0 group-hover:opacity-100 h-6 w-6 p-0 text-gray-400 hover:text-cyan-400"
                        >
                          <Download className="w-3 h-3" />
                        </Button>
                      </div>
                      <p className="text-sm text-gray-300 line-clamp-2 mb-2">{audio.text}</p>
                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <span>{audio.speed}x</span>
                        <span>•</span>
                        <span>{new Date(audio.created_at).toLocaleDateString('vi-VN')}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TTSStudio;
