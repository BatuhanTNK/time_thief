import React, { Component, ErrorInfo, ReactNode } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, ScrollView, DevSettings } from 'react-native';
import { usePlayerStore } from '../store/usePlayerStore';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export default class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error in Chronos App:', error, errorInfo);
  }

  private handleReload = () => {
    this.setState({ hasError: false, error: null });
    DevSettings.reload();
  };

  private handleHardReset = () => {
    // Clear persisted store and reload
    usePlayerStore.getState().resetProgress();
    this.setState({ hasError: false, error: null });
    DevSettings.reload();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <SafeAreaView style={styles.container}>
          <View style={styles.content}>
            <View style={styles.glitchHeader}>
              <Text style={styles.errorText}>⚠ EXCEPTION_DETECTED ⚠</Text>
              <Text style={styles.title}>TIME_PARADOX_CRITICAL</Text>
            </View>

            <View style={styles.terminalBox}>
              <ScrollView contentContainerStyle={styles.scroll}>
                <Text style={styles.prompt}>$ cat /var/log/chronos_crash.log</Text>
                <Text style={styles.logText}>
                  [CRITICAL_FAILURE] An unexpected temporal error has desynchronized the interface.
                </Text>
                <Text style={styles.errorName}>
                  {this.state.error?.name}: {this.state.error?.message}
                </Text>
                {this.state.error?.stack && (
                  <Text style={styles.stackText}>
                    {this.state.error.stack.split('\n').slice(0, 8).join('\n')}
                  </Text>
                )}
              </ScrollView>
            </View>

            <View style={styles.actions}>
              <TouchableOpacity style={styles.reloadBtn} onPress={this.handleReload}>
                <Text style={styles.reloadText}>RE-INITIALIZE SYSTEMS</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.resetBtn} onPress={this.handleHardReset}>
                <Text style={styles.resetText}>FORCE HARD TEMPORAL RESET</Text>
              </TouchableOpacity>
            </View>
          </View>
        </SafeAreaView>
      );
    }

    return this.props.children;
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#050508',
  },
  content: {
    flex: 1,
    padding: 24,
    justifyContent: 'space-between',
  },
  glitchHeader: {
    alignItems: 'center',
    marginTop: 40,
  },
  errorText: {
    color: '#FF003C',
    fontSize: 14,
    letterSpacing: 2,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  title: {
    color: '#FFF',
    fontSize: 20,
    letterSpacing: 4,
    fontWeight: '900',
    textAlign: 'center',
  },
  terminalBox: {
    flex: 1,
    marginVertical: 32,
    borderWidth: 1,
    borderColor: 'rgba(255, 0, 60, 0.4)',
    borderRadius: 10,
    backgroundColor: '#0A0A0F',
    padding: 16,
  },
  scroll: {
    flexGrow: 1,
  },
  prompt: {
    color: '#39FF14',
    fontFamily: 'monospace',
    fontSize: 12,
    marginBottom: 12,
  },
  logText: {
    color: '#8A99AD',
    fontFamily: 'monospace',
    fontSize: 12,
    lineHeight: 18,
    marginBottom: 12,
  },
  errorName: {
    color: '#FFB800',
    fontFamily: 'monospace',
    fontSize: 11,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  stackText: {
    color: '#FF003C',
    fontFamily: 'monospace',
    fontSize: 10,
    lineHeight: 14,
    opacity: 0.8,
  },
  actions: {
    gap: 12,
    marginBottom: 20,
  },
  reloadBtn: {
    backgroundColor: '#39FF14',
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
  },
  reloadText: {
    color: '#000',
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  resetBtn: {
    borderWidth: 1,
    borderColor: '#FF003C',
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
  },
  resetText: {
    color: '#FF003C',
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 1.5,
  },
});
