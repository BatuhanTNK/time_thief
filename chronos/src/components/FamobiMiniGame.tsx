import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
  Alert,
  ScrollView,
} from 'react-native';
import { WebView } from 'react-native-webview';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../theme/ThemeContext';
import { useHaptics } from '../hooks/useHaptics';
import { useSettingsStore } from '../store/useSettingsStore';

const MIN_PLAY_SECONDS = 10; // Minimum seconds the player must play for full reward

const INJECTED_JAVASCRIPT = `
  (function() {
    function log(msg) {
      try {
        window.ReactNativeWebView.postMessage(JSON.stringify({
          event: 'log',
          message: msg
        }));
      } catch (e) {}
    }

    // Diagnostic click listener to find out what blocks the touch
    try {
      window.addEventListener('click', function(e) {
        log("Clicked: " + e.target.tagName + " | ID: " + e.target.id + " | Class: " + e.target.className);
      }, true);
    } catch(e) {
      log("Error adding click listener: " + e.message);
    }

    function setupHooks() {
      // Diagnostic check for inner iframes
      try {
        var iframes = document.getElementsByTagName('iframe');
        for (var i = 0; i < iframes.length; i++) {
          var f = iframes[i];
          if (f && f.src && !f.hasLogged) {
            f.hasLogged = true;
            log("Iframe found: " + f.src);
          }
        }
      } catch(e) {}

      try {
        // 1. Hook window.famobi
        if (window.famobi && !window.famobi.hasHook) {
          window.famobi.hasHook = true;
          log("Hooked window.famobi");
          
          var originalSubmitScore = window.famobi.submitScore;
          window.famobi.submitScore = function(score) {
            log("famobi.submitScore: " + score);
            try {
              window.ReactNativeWebView.postMessage(JSON.stringify({
                event: 'gameOver',
                score: score
              }));
            } catch(e) {}
            if (typeof originalSubmitScore === 'function') {
              return originalSubmitScore.apply(this, arguments);
            }
          };
        }
      } catch(e) {
        log("Error hooking famobi: " + e.message);
      }

      try {
        // 2. Hook window.famobi_analytics
        if (window.famobi_analytics && !window.famobi_analytics.hasHook) {
          window.famobi_analytics.hasHook = true;
          log("Hooked window.famobi_analytics");

          var originalTrack = window.famobi_analytics.trackEvent || window.famobi_analytics.track;
          var trackFn = function() {
            var args = Array.prototype.slice.call(arguments);
            var argsLog = "";
            try {
              argsLog = args.map(function(arg) {
                if (typeof arg === 'object' && arg !== null) {
                  return JSON.stringify(arg);
                }
                return String(arg);
              }).join(" | ");
            } catch(e) {
              argsLog = "Error stringifying: " + e.message;
            }
            log("trackEvent: " + argsLog);

            var isGameOver = false;
            var score = 0;

            for (var i = 0; i < args.length; i++) {
              var arg = args[i];
              if (!arg) continue;

              if (typeof arg === 'string') {
                var lower = arg.toLowerCase();
                if (lower === 'gameover' || lower === 'event_levelscore' || lower === 'levelscore' || lower === 'submitscore') {
                  isGameOver = true;
                }
              } else if (typeof arg === 'object') {
                try {
                  var str = JSON.stringify(arg).toLowerCase();
                  if (str.indexOf('gameover') !== -1 || str.indexOf('levelscore') !== -1) {
                    isGameOver = true;
                  }
                } catch(e) {}

                var possibleKeys = ['score', 'highscore', 'points', 'value', 'levelScore', 'scoreValue'];
                for (var j = 0; j < possibleKeys.length; j++) {
                  var key = possibleKeys[j];
                  if (typeof arg[key] === 'number') {
                    score = arg[key];
                    isGameOver = true;
                  } else if (typeof arg[key] === 'string') {
                    var num = parseInt(arg[key], 10);
                    if (!isNaN(num)) {
                      score = num;
                      isGameOver = true;
                    }
                  }
                }
              }
            }

            if (isGameOver) {
              log("GameOver detected! Score: " + score);
              try {
                window.ReactNativeWebView.postMessage(JSON.stringify({
                  event: 'gameOver',
                  score: score
                }));
              } catch(e) {}
            }

            if (typeof originalTrack === 'function') {
              return originalTrack.apply(this, arguments);
            }
          };
          
          if (window.famobi_analytics.trackEvent) window.famobi_analytics.trackEvent = trackFn;
          if (window.famobi_analytics.track) window.famobi_analytics.track = trackFn;
        }
      } catch(e) {
        log("Error hooking analytics: " + e.message);
      }
    }

    setupHooks();
    setInterval(setupHooks, 500);
  })();
  true;
`;

interface FamobiMiniGameProps {
  visible: boolean;
  taskRewardZK: number;
  scoreMultiplier: number;
  arcadeGameId: string;
  onResult: (success: boolean, score?: number) => void;
  onCancel: () => void;
}

export default function FamobiMiniGame({ visible, taskRewardZK, scoreMultiplier, arcadeGameId, onResult, onCancel }: FamobiMiniGameProps) {
  const { t } = useTranslation();
  const theme = useTheme();
  const { medium, success, warning } = useHaptics();

  const startTimeRef = useRef<number>(Date.now());
  const hasAlertShownRef = useRef<boolean>(false);
  const [elapsed, setElapsed] = useState(0);
  const [debugLogs, setDebugLogs] = useState<string[]>([]);
  const [currentUrl, setCurrentUrl] = useState('');
  const [showDebug, setShowDebug] = useState(false);
  const [loading, setLoading] = useState(true);

  // Track play time
  useEffect(() => {
    if (!visible) return;
    startTimeRef.current = Date.now();
    setElapsed(0);
    setLoading(true);
    hasAlertShownRef.current = false;
    const interval = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startTimeRef.current) / 1000));
    }, 1000);
    return () => clearInterval(interval);
  }, [visible]);

  // Force loading spinner to hide after 5 seconds to prevent ad/tracker loading from blocking the game
  useEffect(() => {
    if (!visible) return;
    const timeout = setTimeout(() => {
      setLoading(false);
    }, 5000);
    return () => clearTimeout(timeout);
  }, [visible]);

  const handleFinish = () => {
    medium();
    const playedEnough = elapsed >= MIN_PLAY_SECONDS;

    if (!playedEnough) {
      // Player didn't play long enough — warn and give half reward
      Alert.alert(
        t('famobi.too_short_title', 'Çok Kısa Oynadın!'),
        t('famobi.too_short_body', {
          defaultValue: `En az ${MIN_PLAY_SECONDS} saniye oynamalısın. Yarı ödül verilecek.`,
          seconds: MIN_PLAY_SECONDS,
        }),
        [
          { text: t('settings.reset_cancel', 'İptal'), style: 'cancel' },
          {
            text: t('famobi.accept_half', 'Kabul Et'),
            onPress: () => {
              warning();
              onResult(false); // half reward
            },
          },
        ]
      );
    } else {
      // Player played enough — confirm full reward
      Alert.alert(
        t('famobi.confirm_title', 'Görevi Tamamla'),
        t('famobi.confirm_body', 'Oyunu oynadınız mı? Ödülünüzü almak ve görevi bitirmek için onaylayın.'),
        [
          { text: t('settings.reset_cancel', 'İptal'), style: 'cancel' },
          {
            text: t('famobi.confirm_yes', 'Onayla'),
            onPress: () => {
              success();
              onResult(true);
            },
          },
        ]
      );
    }
  };

  const handleCancel = () => {
    medium();
    onCancel(); // Just dismiss — don't complete the task
  };

  const handleMessage = (event: any) => {
    try {
      const rawData = event.nativeEvent.data;
      if (!rawData) return;

      console.log("[WebView Message]:", rawData);

      // Log raw message for debugging
      setDebugLogs((prev) => [
        `${new Date().toLocaleTimeString()}: ${rawData.slice(0, 80)}`,
        ...prev
      ].slice(0, 10));

      // Parse recursively in case it was double-encoded or stringified multiple times
      let data = rawData;
      for (let i = 0; i < 3; i++) {
        if (typeof data === 'string') {
          try {
            data = JSON.parse(data);
          } catch (e) {
            break;
          }
        } else {
          break;
        }
      }

      if (!data) return;

      const dataStr = JSON.stringify(data).toLowerCase();
      let isGameOver = false;
      let score = 0;

      // Check if data is an object
      if (typeof data === 'object' && data !== null) {
        // Look for game over or score events
        if (
          data.event === 'game.gameOver' || 
          data.type === 'game.gameOver' ||
          data.event === 'gameOver' ||
          data.type === 'gameOver' ||
          data.action === 'gameOver' ||
          data.action === 'gameover' ||
          data.event === 'submitHighscore' ||
          data.event === 'submitScore' ||
          data.event === 'score' ||
          dataStr.includes('gameover') ||
          dataStr.includes('game.gameover')
        ) {
          isGameOver = true;
        }

        // Try to find a score in the object
        if (typeof data.score === 'number') {
          score = data.score;
        } else if (typeof data.highscore === 'number') {
          score = data.highscore;
        } else if (data.data && typeof data.data.score === 'number') {
          score = data.data.score;
        } else if (typeof data.value === 'number') {
          score = data.value;
        }
      } else if (typeof data === 'string') {
        const lowerData = data.toLowerCase();
        if (
          lowerData.includes('gameover') ||
          lowerData.includes('game.gameover') ||
          lowerData.includes('highscore') ||
          lowerData.includes('submitscore')
        ) {
          isGameOver = true;
        }
      }

      if (isGameOver) {
        if (hasAlertShownRef.current) return;
        hasAlertShownRef.current = true;
        success();
        Alert.alert(
          t('famobi.gameover_title', 'Oyun Bitti!'),
          t('famobi.gameover_body', {
            defaultValue: `Toplam Skorunuz: ${score}\nKazanılan Ödül: ${score * scoreMultiplier} ZK`,
            score,
            reward: score * scoreMultiplier,
          }),
          [
            {
              text: t('famobi.confirm_yes', 'Ana Menüye Dön'),
              onPress: () => {
                onResult(true, score);
              },
            },
          ]
        );
      }
    } catch (e) {
      // Ignore
    }
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const readyForFullReward = elapsed >= MIN_PLAY_SECONDS;

  if (!visible) return null;

  return (
    <View style={[styles.absoluteContainer, { backgroundColor: theme.background }]}>
      <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
        {/* Top Header */}
        <View style={[styles.header, { borderBottomColor: theme.border, backgroundColor: theme.surface }]}>
          <TouchableOpacity onPress={handleCancel} style={styles.btn}>
            <Text style={[styles.btnText, { color: theme.dangerRed, fontFamily: 'ShareTechMono_400Regular' }]}>
              {t('settings.reset_cancel', 'İptal')}
            </Text>
          </TouchableOpacity>

          <View style={styles.headerCenter}>
            <Text style={[styles.title, { color: theme.cyberPurple, fontFamily: 'Orbitron_700Bold' }]}>
              ARCADE
            </Text>
            <Text style={[styles.timer, {
              color: readyForFullReward ? theme.neonGreen : theme.textMuted,
              fontFamily: 'ShareTechMono_400Regular',
            }]}>
              ⏱ {formatTime(elapsed)}
            </Text>
          </View>

          <TouchableOpacity
            onPress={handleFinish}
            style={[
              styles.btn,
              styles.finishBtn,
              { backgroundColor: readyForFullReward ? theme.neonGreen : theme.surfaceElevated },
            ]}
          >
            <Text style={[styles.btnText, {
              color: readyForFullReward ? '#000' : theme.textMuted,
              fontFamily: 'Orbitron_700Bold',
            }]}>
              {t('famobi.finish_btn', 'Bitir')}
            </Text>
          </TouchableOpacity>
        </View>

        {/* WebView wrapped in View container for Modal focus issues on Android */}
        <View style={{ flex: 1 }}>
          <WebView
            source={{ uri: `https://play.famobi.com/${arcadeGameId}` }}
            style={styles.webview}
            javaScriptEnabled={true}
            domStorageEnabled={true}
            allowsInlineMediaPlayback={true}
            mediaPlaybackRequiresUserAction={false}
            mixedContentMode="always"
            injectedJavaScript={INJECTED_JAVASCRIPT}
            injectedJavaScriptBeforeContentLoaded={INJECTED_JAVASCRIPT}
            onMessage={handleMessage}
            onNavigationStateChange={(navState) => {
              setCurrentUrl(navState.url);
            }}
            onLoad={() => setLoading(false)}
            onLoadEnd={() => setLoading(false)}
            onLoadProgress={({ nativeEvent }) => {
              if (nativeEvent.progress >= 0.8) {
                setLoading(false);
              }
            }}
          />
        </View>

        {loading && (
          <View style={[styles.loading, { backgroundColor: 'rgba(10, 10, 15, 0.6)' }]}>
            <ActivityIndicator size="large" color={theme.cyberPurple} />
          </View>
        )}

        {/* Floating Toggle Button */}
        <TouchableOpacity
          onPress={() => setShowDebug(!showDebug)}
          style={{
            position: 'absolute',
            bottom: 15,
            left: 15,
            width: 32,
            height: 32,
            borderRadius: 16,
            backgroundColor: 'rgba(0,0,0,0.7)',
            borderWidth: 1,
            borderColor: theme.border,
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 10000,
          }}
        >
          <Text style={{ fontSize: 14 }}>🐞</Text>
        </TouchableOpacity>

        {/* Debug Logs Panel */}
        {showDebug && (
          <View style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            backgroundColor: 'rgba(0,0,0,0.85)',
            padding: 8,
            borderTopWidth: 1,
            borderColor: theme.border,
            maxHeight: 120,
            zIndex: 9999,
          }}>
            <Text style={{ fontSize: 9, color: theme.neonGreen, fontWeight: 'bold', marginBottom: 2 }}>
              Debug Logs ({currentUrl.slice(0, 50)})
            </Text>
            <ScrollView nestedScrollEnabled={true}>
              {debugLogs.length === 0 ? (
                <Text style={{ fontSize: 8, color: '#aaa' }}>No logs yet. Play the game to trigger events.</Text>
              ) : (
                debugLogs.map((log, idx) => (
                  <Text key={idx} style={{ fontSize: 8, color: '#fff', fontFamily: 'monospace' }}>{log}</Text>
                ))
              )}
            </ScrollView>
          </View>
        )}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  absoluteContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 99999,
  },
  container: { flex: 1 },
  header: {
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    borderBottomWidth: 1,
  },
  headerCenter: { alignItems: 'center' },
  title: { fontSize: 14, letterSpacing: 2 },
  timer: { fontSize: 11, marginTop: 2 },
  btn: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: 6 },
  finishBtn: { paddingHorizontal: 16 },
  btnText: { fontSize: 12, letterSpacing: 1 },
  webview: { flex: 1, width: '100%', height: '100%' },
  loading: {
    ...StyleSheet.absoluteFill,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
