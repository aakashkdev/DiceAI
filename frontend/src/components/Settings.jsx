import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Settings as SettingsIcon, Volume2, Monitor, Bell, Palette, ArrowLeft, Save } from 'lucide-react';
import toast from 'react-hot-toast';

const Settings = ({ onViewChange }) => {
  const [settings, setSettings] = useState({
    audio: {
      masterVolume: 80,
      musicVolume: 60,
      sfxVolume: 90,
      enableSounds: true
    },
    graphics: {
      quality: 'high',
      animations: true,
      particles: true,
      reduceMotion: false
    },
    gameplay: {
      autoRoll: false,
      confirmExit: true,
      showTutorial: true,
      language: 'english'
    },
    notifications: {
      gameInvites: true,
      friendRequests: true,
      achievements: true,
      news: false
    }
  });

  const updateSetting = (category, key, value) => {
    setSettings(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        [key]: value
      }
    }));
  };

  const saveSettings = () => {
    // Save settings to localStorage or send to backend
    localStorage.setItem('diceMasterSettings', JSON.stringify(settings));
    toast.success('Settings saved successfully!');
  };

  const resetSettings = () => {
    const defaultSettings = {
      audio: {
        masterVolume: 80,
        musicVolume: 60,
        sfxVolume: 90,
        enableSounds: true
      },
      graphics: {
        quality: 'high',
        animations: true,
        particles: true,
        reduceMotion: false
      },
      gameplay: {
        autoRoll: false,
        confirmExit: true,
        showTutorial: true,
        language: 'english'
      },
      notifications: {
        gameInvites: true,
        friendRequests: true,
        achievements: true,
        news: false
      }
    };
    setSettings(defaultSettings);
    toast.success('Settings reset to default!');
  };

  const settingSections = [
    {
      id: 'audio',
      name: 'Audio',
      icon: Volume2,
      settings: [
        { key: 'masterVolume', name: 'Master Volume', type: 'slider' },
        { key: 'musicVolume', name: 'Music Volume', type: 'slider' },
        { key: 'sfxVolume', name: 'SFX Volume', type: 'slider' },
        { key: 'enableSounds', name: 'Enable Sounds', type: 'toggle' }
      ]
    },
    {
      id: 'graphics',
      name: 'Graphics',
      icon: Monitor,
      settings: [
        { key: 'quality', name: 'Quality', type: 'select', options: ['low', 'medium', 'high', 'ultra'] },
        { key: 'animations', name: 'Animations', type: 'toggle' },
        { key: 'particles', name: 'Particle Effects', type: 'toggle' },
        { key: 'reduceMotion', name: 'Reduce Motion', type: 'toggle' }
      ]
    },
    {
      id: 'gameplay',
      name: 'Gameplay',
      icon: Palette,
      settings: [
        { key: 'autoRoll', name: 'Auto Roll', type: 'toggle' },
        { key: 'confirmExit', name: 'Confirm Exit', type: 'toggle' },
        { key: 'showTutorial', name: 'Show Tutorial', type: 'toggle' },
        { key: 'language', name: 'Language', type: 'select', options: ['english', 'hindi', 'spanish', 'french'] }
      ]
    },
    {
      id: 'notifications',
      name: 'Notifications',
      icon: Bell,
      settings: [
        { key: 'gameInvites', name: 'Game Invites', type: 'toggle' },
        { key: 'friendRequests', name: 'Friend Requests', type: 'toggle' },
        { key: 'achievements', name: 'Achievements', type: 'toggle' },
        { key: 'news', name: 'News & Updates', type: 'toggle' }
      ]
    }
  ];

  return (
    <div className="min-h-screen p-4 bg-gradient-to-br from-gray-900 via-primary-900 to-secondary-900">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <motion.div
          className="flex items-center gap-4 mb-8"
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
        >
          <button
            onClick={() => onViewChange('main-menu')}
            className="btn-secondary flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>
          <div className="text-center flex-1">
            <div className="flex items-center justify-center gap-3 mb-2">
              <SettingsIcon className="w-8 h-8 text-primary-400" />
              <h1 className="text-4xl font-bold bg-gradient-to-r from-primary-400 to-secondary-400 bg-clip-text text-transparent">
                Settings
              </h1>
            </div>
            <p className="text-gray-400">Customize your gaming experience</p>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {settingSections.map((section, sectionIndex) => {
            const Icon = section.icon;
            return (
              <motion.div
                key={section.id}
                className="glass-card p-6"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: sectionIndex * 0.1 }}
              >
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <Icon className="w-5 h-5 text-primary-400" />
                  {section.name}
                </h3>
                
                <div className="space-y-4">
                  {section.settings.map((setting) => (
                    <div key={setting.key} className="flex items-center justify-between">
                      <span className="text-gray-300">{setting.name}</span>
                      
                      {setting.type === 'toggle' && (
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={settings[section.id][setting.key]}
                            onChange={(e) => updateSetting(section.id, setting.key, e.target.checked)}
                            className="sr-only peer"
                          />
                          <div className="w-11 h-6 bg-gray-700 peer-focus:ring-2 peer-focus:ring-primary-500 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-500"></div>
                        </label>
                      )}
                      
                      {setting.type === 'slider' && (
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={settings[section.id][setting.key]}
                          onChange={(e) => updateSetting(section.id, setting.key, parseInt(e.target.value))}
                          className="w-24 accent-primary-500"
                        />
                      )}
                      
                      {setting.type === 'select' && (
                        <select
                          value={settings[section.id][setting.key]}
                          onChange={(e) => updateSetting(section.id, setting.key, e.target.value)}
                          className="bg-gray-700 border border-gray-600 rounded-lg px-2 py-1 text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                        >
                          {setting.options.map(option => (
                            <option key={option} value={option}>
                              {option.charAt(0).toUpperCase() + option.slice(1)}
                            </option>
                          ))}
                        </select>
                      )}
                    </div>
                  ))}
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Action Buttons */}
        <motion.div
          className="glass-card p-6 mt-6 flex gap-4 justify-center"
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.8 }}
        >
          <button
            onClick={saveSettings}
            className="btn-primary flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            Save Settings
          </button>
          <button
            onClick={resetSettings}
            className="btn-secondary"
          >
            Reset to Default
          </button>
        </motion.div>
      </div>
    </div>
  );
};

export default Settings;