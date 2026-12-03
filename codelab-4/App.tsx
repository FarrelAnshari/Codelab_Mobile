import React, { useState } from 'react';
import { StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import SecureVaultDemo from './src/app/(app)/SecureVaultDemo';
import CloudHealthScreen from './src/app/(app)/health';
import LoginScreen from './src/app/(auth)/login';

export default function App() {
  const [activeTab, setActiveTab] = useState<'codelab1' | 'codelab2' | 'codelab3'>('codelab3');

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#000000" />
        <View style={styles.tabBar}>
          <TouchableOpacity
            style={[styles.tabButton, activeTab === 'codelab1' && styles.tabButtonActive]}
            onPress={() => setActiveTab('codelab1')}
          >
            <Text style={[styles.tabText, activeTab === 'codelab1' && styles.tabTextActive]}>
              Codelab 1 (Vault)
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tabButton, activeTab === 'codelab2' && styles.tabButtonActive]}
            onPress={() => setActiveTab('codelab2')}
          >
            <Text style={[styles.tabText, activeTab === 'codelab2' && styles.tabTextActive]}>
              Codelab 2 (Health)
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tabButton, activeTab === 'codelab3' && styles.tabButtonActive]}
            onPress={() => setActiveTab('codelab3')}
          >
            <Text style={[styles.tabText, activeTab === 'codelab3' && styles.tabTextActive]}>
              Codelab 3 (Auth)
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.content}>
          {activeTab === 'codelab1' && (
            <View style={styles.vaultWrapper}>
              <SecureVaultDemo />
            </View>
          )}
          {activeTab === 'codelab2' && <CloudHealthScreen />}
          {activeTab === 'codelab3' && <LoginScreen />}
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#0a0a0a',
    padding: 6,
    marginHorizontal: 16,
    marginTop: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#262626',
    gap: 6,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 8,
  },
  tabButtonActive: {
    backgroundColor: '#1f1f1f',
  },
  tabText: {
    color: '#888888',
    fontSize: 12,
    fontWeight: '600',
  },
  tabTextActive: {
    color: '#ffffff',
    fontWeight: '700',
  },
  content: {
    flex: 1,
  },
  vaultWrapper: {
    flex: 1,
    justifyContent: 'center',
    padding: 16,
  },
});
