import React, { Component, ErrorInfo, ReactNode } from 'react';
import { View, Text, StyleSheet, Pressable, SafeAreaView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { logException } from '../utils/analytics';
import { playSound } from '../utils/soundManager';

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
    error: null
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('[ErrorBoundary] Unhandled error caught:', error, errorInfo);
    logException(`${error.name}: ${error.message} - ${errorInfo.componentStack}`, true);
  }

  private handleRestart = async () => {
    try {
      await playSound('click');
    } catch (e) {
      // Ignore audio error
    }
    // Attempt state reset to retry rendering
    this.setState({ hasError: false, error: null });
  };

  public render() {
    if (this.state.hasError) {
      return (
        <SafeAreaView style={styles.container}>
          <View style={styles.card}>
            <View style={styles.iconWrapper}>
              <Ionicons name="warning-outline" size={32} color="#D85A30" />
            </View>
            <Text style={styles.title}>Something went wrong</Text>
            <Text style={styles.subtitle}>
              An unexpected error occurred while rendering the grid. We have logged this error and are looking into it.
            </Text>
            
            {this.state.error && (
              <View style={styles.errorLog}>
                <Text numberOfLines={3} style={styles.errorLogText}>
                  {this.state.error.name}: {this.state.error.message}
                </Text>
              </View>
            )}

            <Pressable style={styles.retryBtn} onPress={this.handleRestart}>
              <Text style={styles.retryBtnText}>Try Again</Text>
            </Pressable>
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
    backgroundColor: '#0D0D0D',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  card: {
    backgroundColor: '#141414',
    borderColor: '#1E1E1E',
    borderWidth: 1.5,
    borderRadius: 18,
    padding: 24,
    alignItems: 'center',
    width: '100%',
    maxWidth: 380,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 8,
  },
  iconWrapper: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(216, 90, 48, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  title: {
    fontFamily: 'Nunito_700Bold',
    fontSize: 18,
    fontWeight: '900',
    color: '#F5F3EE',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: 'Nunito_600SemiBold',
    fontSize: 12,
    color: '#888888',
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 16,
  },
  errorLog: {
    width: '100%',
    backgroundColor: '#0D0D0D',
    borderColor: '#1A1A1A',
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    marginBottom: 20,
  },
  errorLogText: {
    fontFamily: 'monospace',
    fontSize: 9,
    color: '#D85A30',
  },
  retryBtn: {
    backgroundColor: '#534AB7',
    borderRadius: 10,
    height: 40,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  retryBtnText: {
    fontFamily: 'Nunito_700Bold',
    fontSize: 13,
    fontWeight: 'bold',
    color: '#EEEDFE',
  },
});
