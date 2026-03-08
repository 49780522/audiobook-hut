import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const API_BASE = 'http://localhost:3001/api';

interface Playlist {
  id: number;
  name: string;
  description: string;
  audio_count: number;
  created_at: string;
}

const Home: React.FC = () => {
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [newPlaylistName, setNewPlaylistName] = useState('');

  useEffect(() => {
    fetchPlaylists();
  }, []);

  const fetchPlaylists = async () => {
    try {
      const res = await axios.get(`${API_BASE}/playlists`);
      setPlaylists(res.data.playlists);
    } catch (error) {
      console.error('获取书单失败:', error);
    }
  };

  const createPlaylist = async () => {
    if (!newPlaylistName.trim()) return;
    try {
      await axios.post(`${API_BASE}/playlists`, {
        name: newPlaylistName,
        description: ''
      });
      setNewPlaylistName('');
      fetchPlaylists();
    } catch (error) {
      console.error('创建书单失败:', error);
    }
  };

  return (
    <div className="space-y-6">
      {/* Create Playlist */}
      <div className="bg-white rounded-lg shadow p-4">
        <h2 className="text-lg font-semibold mb-3">创建新书单</h2>
        <div className="flex gap-2">
          <input
            type="text"
            value={newPlaylistName}
            onChange={(e) => setNewPlaylistName(e.target.value)}
            placeholder="书单名称"
            className="flex-1 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            onClick={createPlaylist}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            创建
          </button>
        </div>
      </div>

      {/* Playlists */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {playlists.map((playlist) => (
          <Link
            key={playlist.id}
            to={`/playlist/${playlist.id}`}
            className="bg-white rounded-lg shadow p-4 hover:shadow-lg transition"
          >
            <div className="h-32 bg-gradient-to-br from-blue-400 to-purple-500 rounded-lg mb-3 flex items-center justify-center">
              <span className="text-4xl">📚</span>
            </div>
            <h3 className="font-semibold text-lg truncate">{playlist.name}</h3>
            <p className="text-gray-500 text-sm">{playlist.audio_count} 个音频</p>
          </Link>
        ))}
      </div>

      {playlists.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          <p className="text-lg">还没有书单</p>
          <p>创建一个开始整理你的音频吧</p>
        </div>
      )}
    </div>
  );
};

export default Home;
