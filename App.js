import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  Image,
  TextInput,
  Button,
  ScrollView,
  StyleSheet,
  Alert,
  Pressable,
  Dimensions,
  Switch
} from 'react-native';

export default function LayoutTester() {
  // États pour les dimensions
  const [containerDimensions, setContainerDimensions] = useState({ width: 0, height: 0 });
  const [avatarDimensions, setAvatarDimensions] = useState({ width: 0, height: 0 });
  const [titleDimensions, setTitleDimensions] = useState({ width: 0, height: 0 });
  const [inputDimensions, setInputDimensions] = useState({ width: 0, height: 0 });
  
  // États pour la configuration
  const [showDimensions, setShowDimensions] = useState(true);
  const [logs, setLogs] = useState([]);
  const [orientation, setOrientation] = useState('portrait');
  
  // Référence pour le ScrollView
  const scrollViewRef = useRef(null);

  // Surveiller les changements d'orientation
  useEffect(() => {
    const updateOrientation = () => {
      const { width, height } = Dimensions.get('window');
      const newOrientation = width > height ? 'paysage' : 'portrait';
      setOrientation(newOrientation);
      console.log(`Orientation changée: ${newOrientation} (${width}x${height})`);
    };

    Dimensions.addEventListener('change', updateOrientation);
    return () => Dimensions.removeEventListener('change', updateOrientation);
  }, []);

  // Gestionnaire onLayout générique
  const createLayoutHandler = (componentName) => (event) => {
    const { width, height, x, y } = event.nativeEvent.layout;
    const logMessage = `${componentName}: ${width.toFixed(0)}x${height.toFixed(0)} (position: ${x.toFixed(0)},${y.toFixed(0)})`;
    
    // Mettre à jour l'état spécifique
    switch(componentName) {
      case 'Container':
        setContainerDimensions({ width, height, x, y });
        break;
      case 'Avatar':
        setAvatarDimensions({ width, height, x, y });
        break;
      case 'Title':
        setTitleDimensions({ width, height, x, y });
        break;
      case 'TextInput':
        setInputDimensions({ width, height, x, y });
        break;
    }
    
    // Ajouter au log
    const newLog = {
      id: Date.now(),
      time: new Date().toLocaleTimeString(),
      message: logMessage
    };
    
    setLogs(prev => [newLog, ...prev].slice(0, 10)); // Garder les 10 derniers logs
    
    // Log dans la console
    console.log(`📐 ${logMessage}`);
  };

  // Effacer les logs
  const clearLogs = () => {
    setLogs([]);
    console.clear();
    console.log('✅ Logs effacés');
  };

  // Copier toutes les dimensions
  const copyAllDimensions = () => {
    const allDimensions = {
      container: containerDimensions,
      avatar: avatarDimensions,
      title: titleDimensions,
      input: inputDimensions,
      screen: Dimensions.get('window'),
      orientation
    };
    console.log('📋 Toutes les dimensions:', JSON.stringify(allDimensions, null, 2));
    Alert.alert('Dimensions copiées', 'Voir la console pour les détails complets');
  };

  return (
    <ScrollView 
      ref={scrollViewRef}
      contentContainerStyle={styles.scrollContainer}
      onLayout={createLayoutHandler('ScrollContainer')}
    >
      <View 
        style={styles.container}
        onLayout={createLayoutHandler('Container')}
      >
        <Text style={styles.mainTitle}>Testeur de Layout - onLayout</Text>
        <Text style={styles.subtitle}>
          Orientation: {orientation} | 
          Screen: {Dimensions.get('window').width.toFixed(0)}x{Dimensions.get('window').height.toFixed(0)}
        </Text>

        {/* Contrôles */}
        <View style={styles.controls}>
          <View style={styles.controlRow}>
            <Text>Afficher les dimensions: </Text>
            <Switch
              value={showDimensions}
              onValueChange={setShowDimensions}
              trackColor={{ false: '#767577', true: '#81b0ff' }}
              thumbColor={showDimensions ? '#007AFF' : '#f4f3f4'}
            />
          </View>
          
          <View style={styles.buttonRow}>
            <Button title="Effacer logs" onPress={clearLogs} color="#6c757d" />
            <Button title="Copier dims" onPress={copyAllDimensions} color="#28a745" />
          </View>
        </View>

        {/* Section Avatar avec dimensions visibles */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>1. Avatar</Text>
          <Pressable
            onLayout={createLayoutHandler('Avatar')}
            style={({ pressed }) => [
              styles.avatarContainer,
              pressed && styles.pressed,
              showDimensions && styles.highlighted
            ]}
            onPress={() => Alert.alert('Avatar', `Dimensions: ${avatarDimensions.width}x${avatarDimensions.height}`)}
          >
            <Image
              source={{ uri: 'https://i.pravatar.cc/150?img=8' }}
              style={styles.avatar}
            />
            {showDimensions && (
              <View style={styles.dimensionOverlay}>
                <Text style={styles.dimensionText}>
                  {avatarDimensions.width.toFixed(0)}x{avatarDimensions.height.toFixed(0)}
                </Text>
              </View>
            )}
          </Pressable>
        </View>

        {/* Section Titre */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>2. Titre</Text>
          <View 
            onLayout={createLayoutHandler('Title')}
            style={[styles.titleContainer, showDimensions && styles.highlighted]}
          >
            <Text style={styles.title}>Profil Utilisateur</Text>
            {showDimensions && (
              <Text style={styles.dimensionInline}>
                {titleDimensions.width.toFixed(0)} x {titleDimensions.height.toFixed(0)}
              </Text>
            )}
          </View>
        </View>

        {/* Section Input avec dimensions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>3. Champ de texte</Text>
          <TextInput
            onLayout={createLayoutHandler('TextInput')}
            style={[styles.input, showDimensions && styles.highlighted]}
            placeholder="Tapez quelque chose..."
            placeholderTextColor="#999"
          />
          {showDimensions && inputDimensions.width > 0 && (
            <Text style={styles.dimensionInfo}>
              Input: {inputDimensions.width.toFixed(0)}px large × {inputDimensions.height.toFixed(0)}px haut
            </Text>
          )}
        </View>

        {/* Résumé des dimensions */}
        <View style={styles.summary}>
          <Text style={styles.summaryTitle}>Résumé des Dimensions</Text>
          <View style={styles.dimensionList}>
            <Text style={styles.dimensionItem}>
              📦 Container: {containerDimensions.width.toFixed(0)} × {containerDimensions.height.toFixed(0)}
            </Text>
            <Text style={styles.dimensionItem}>
              🖼️ Avatar: {avatarDimensions.width.toFixed(0)} × {avatarDimensions.height.toFixed(0)}
            </Text>
            <Text style={styles.dimensionItem}>
              📝 Titre: {titleDimensions.width.toFixed(0)} × {titleDimensions.height.toFixed(0)}
            </Text>
            <Text style={styles.dimensionItem}>
              ⌨️ Input: {inputDimensions.width.toFixed(0)} × {inputDimensions.height.toFixed(0)}
            </Text>
          </View>
        </View>

        {/* Logs en temps réel */}
        <View style={styles.logsContainer}>
          <View style={styles.logsHeader}>
            <Text style={styles.logsTitle}>📋 Logs Console (10 derniers)</Text>
            <Text style={styles.logsCount}>{logs.length} événements</Text>
          </View>
          
          {logs.length > 0 ? (
            logs.map((log) => (
              <View key={log.id} style={styles.logItem}>
                <Text style={styles.logTime}>{log.time}</Text>
                <Text style={styles.logMessage}>{log.message}</Text>
              </View>
            ))
          ) : (
            <Text style={styles.noLogs}>Aucun événement onLayout encore déclenché</Text>
          )}
        </View>

        {/* Instructions */}
        <View style={styles.instructions}>
          <Text style={styles.instructionsTitle}>Instructions :</Text>
          <Text style={styles.instruction}>• onLayout se déclenche au rendu initial</Text>
          <Text style={styles.instruction}>• Changez l'orientation pour voir de nouveaux logs</Text>
          <Text style={styles.instruction}>• Appuyez sur les composants pour voir leurs dimensions</Text>
          <Text style={styles.instruction}>• Ouvrez la console Expo pour tous les logs</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContainer: {
    flexGrow: 1,
    backgroundColor: '#f8f9fa',
  },
  container: {
    padding: 20,
    paddingBottom: 40,
  },
  mainTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#2c3e50',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    textAlign: 'center',
    color: '#7f8c8d',
    marginBottom: 25,
  },
  controls: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 12,
    marginBottom: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  controlRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    gap: 10,
  },
  section: {
    marginBottom: 25,
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#34495e',
    marginBottom: 15,
  },
  avatarContainer: {
    alignSelf: 'center',
    position: 'relative',
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 3,
    borderColor: '#3498db',
  },
  pressed: {
    opacity: 0.8,
    transform: [{ scale: 0.95 }],
  },
  highlighted: {
    borderWidth: 2,
    borderColor: '#e74c3c',
    borderStyle: 'dashed',
  },
  dimensionOverlay: {
    position: 'absolute',
    bottom: -25,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(231, 76, 60, 0.9)',
    padding: 5,
    borderRadius: 4,
  },
  dimensionText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  titleContainer: {
    padding: 15,
    backgroundColor: '#ecf0f1',
    borderRadius: 8,
    alignItems: 'center',
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  dimensionInline: {
    fontSize: 12,
    color: '#e74c3c',
    marginTop: 5,
    fontWeight: 'bold',
  },
  input: {
    borderWidth: 1,
    borderColor: '#bdc3c7',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: 'white',
    minHeight: 50,
  },
  dimensionInfo: {
    fontSize: 12,
    color: '#7f8c8d',
    marginTop: 5,
    fontStyle: 'italic',
  },
  summary: {
    backgroundColor: '#2c3e50',
    padding: 20,
    borderRadius: 12,
    marginBottom: 25,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 15,
  },
  dimensionList: {
    gap: 8,
  },
  dimensionItem: {
    color: '#ecf0f1',
    fontSize: 14,
    marginBottom: 5,
  },
  logsContainer: {
    backgroundColor: '#34495e',
    padding: 20,
    borderRadius: 12,
    marginBottom: 25,
  },
  logsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  logsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'white',
  },
  logsCount: {
    fontSize: 14,
    color: '#3498db',
    fontWeight: 'bold',
  },
  logItem: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    padding: 10,
    borderRadius: 6,
    marginBottom: 8,
  },
  logTime: {
    fontSize: 11,
    color: '#95a5a6',
    marginBottom: 2,
  },
  logMessage: {
    fontSize: 13,
    color: '#ecf0f1',
    fontFamily: 'monospace',
  },
  noLogs: {
    color: '#bdc3c7',
    fontStyle: 'italic',
    textAlign: 'center',
    padding: 20,
  },
  instructions: {
    backgroundColor: '#f1c40f',
    padding: 20,
    borderRadius: 12,
  },
  instructionsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 10,
  },
  instruction: {
    fontSize: 14,
    color: '#2c3e50',
    marginBottom: 5,
    marginLeft: 10,
  },
});