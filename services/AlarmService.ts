import { createAudioPlayer } from 'expo-audio';
import { Vibration } from 'react-native';

class AlarmService {
  private player: any = null;
  private isPlaying = false;

  async loadAlarmSound() {
    try {
      this.player = createAudioPlayer(require('../assets/sounds/alarm.wav'));
      console.log('✅ Custom alarm sound loaded');
    } catch (error) {
      console.log('Error loading alarm sound:', error);
    }
  }

  async playAlarm() {
    try {
      Vibration.vibrate([0, 500, 200, 500, 200, 500]);
      
      if (this.player) {
        await this.player.play();
        this.isPlaying = true;
      }
    } catch (error) {
      console.error('Error playing alarm:', error);
      Vibration.vibrate([0, 1000]);
    }
  }

  async stopAlarm() {
    try {
      if (this.player && this.isPlaying) {
        await this.player.pause();
        this.isPlaying = false;
      }
      Vibration.cancel();
    } catch (error) {
      console.error('Error stopping alarm:', error);
    }
  }

  async cleanup() {
    try {
      if (this.player) {
        await this.player.remove();
        this.player = null;
      }
    } catch (error) {
      console.error('Error cleaning up alarm:', error);
    }
  }
}

export default new AlarmService();