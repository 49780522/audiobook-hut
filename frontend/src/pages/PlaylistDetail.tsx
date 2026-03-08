import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';

const API_BASE = 'http://localhost:3001/api';

interface Audio {
  id: number;
  title: string;
  duration: number;
  format: string;
}

interface Playlist {
  id: number;
  name: string;
  description: string;
  audios: Audio[];
}

const PlaylistDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [playlist, setPlaylist] = useState<Playlist | null>(null);
  const [currentAudio, setCurrentAudio] = useState<Audio | null>(null);

  useEffect(() => {
    fetchPlaylist();
  }, [id]);

  const fetchPlaylist = async () => {
    try {
      const res = await axios.get(`${API_BASE}/playlists/${id}`);
      setPlaylist(res.data.playlist);
    } catch (error) {
      console.error('获取书单失败:', error);
    }
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (!playlist) {
    return <div className="text-center py-12">加载中...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg p-8 text-white">
        <h1 className="text-3xl font-bold mb-2">{playlist.name}</h1>
        <p className="opacity-80">{playlist.description || '暂无描述'}</p>
        <p className="mt-4 text-sm opacity-70">{playlist.audios?.length || 0} 个音频</p>
      </div>

      {/* Audio List */}
      <div className="bg-white rounded-lg shadow">
        {playlist.audios?.length > 0 ? (
          <div className="divide-y">
            {playlist.audios.map((audio, index) => (
              <div
                key={audio.id}
                onClick={() => setCurrentAudio(audio)}
                className={`p-4 flex items-center gap-4 cursor-pointer hover:bg-gray-50 transition ${
                  currentAudio?.id === audio.id ? 'bg-blue-50' : ''
                }`}
              >
                <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                  {currentAudio?.id === audio.id ? '▶' : (index + 1)}
                </div>
                
                <div className="flex-1">
                  <h3 className="font-medium">{audio.title}</h3>
                  <p className="text-sm text-gray-500">
                    {formatDuration(audio.duration)} • {audio.format.toUpperCase()}
                  </p>
                </div>

                <button className="text-gray-400 hover:text-blue-600">
                  ▶
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-12 text-center text-gray-500">
            <p>书单还没有音频</p>
            <p className="mt-2">去上传一些音频吧</p>
          </div>
        )}
      </div>

      {/* Audio Player */}
      {currentAudio && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t shadow-lg p-4 z-50">
          <div className="max-w-7xl mx-auto flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center text-white">
              🎵
            </div>
            <div className="flex-1">
              <p className="font-medium truncate">{currentAudio.title}</p>
              <p className="text-sm text-gray-500">{formatDuration(currentAudio.duration)}</p>
            </div>
            
            <div className="flex items-center gap-3">
              <button className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">⏮</button>
              <button className="w-12 h-12 rounded-full bg-blue-600 text-white flex items-center justify-center">▶</button>
              <button className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">⏭</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PlaylistDetail;
