import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  Linking,
  ImageBackground,
  StatusBar,
  Platform,
  Animated,
  Easing,
  Dimensions
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const { width, height } = Dimensions.get('window');

export default function SupportScreen() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [expandedFaq, setExpandedFaq] = useState(null);

  // Animaciones
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  React.useEffect(() => {
    // Animación de entrada
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      })
    ]).start();
  }, []);

  const startPulse = () => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  };

  React.useEffect(() => {
    startPulse();
  }, []);

  const faqItems = [
    {
      question: '¿Cómo deposito dinero?',
      answer: 'Ve a la sección de "Comprar Fichas" y elige tu método de pago preferido.'
    },
    {
      question: '¿Cuánto tarda una transferencia?',
      answer: 'Las transferencias entre usuarios son instantáneas.'
    },
    {
      question: '¿Hay comisiones por transferir?',
      answer: 'No, todas las transferencias entre usuarios son sin comisión.'
    },
    {
      question: '¿Cómo retiro mis ganancias?',
      answer: 'Actualmente las retiros están disponibles contactando a soporte.'
    },
    {
      question: '¿Qué es el bono diario?',
      answer: 'Puedes reclamar bonos diarios en la sección de Perfil.'
    },
    {
      question: '¿Los juegos son justos?',
      answer: 'Todos nuestros juegos usan generadores aleatorios certificados.'
    },
  ];

  const handleSubmit = () => {
    if (!name || !email || !subject || !message) {
      Alert.alert('Error', 'Por favor completa todos los campos');
      return;
    }

    // Enviar email
    const emailUrl = `mailto:soporte@manekicasino.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(
      `Nombre: ${name}\nEmail: ${email}\n\nMensaje:\n${message}`
    )}`;
    
    Linking.openURL(emailUrl).catch(() => {
      Alert.alert('Error', 'No se pudo abrir la aplicación de email');
    });

    Alert.alert(
      'Mensaje Enviado',
      'Tu consulta ha sido enviada a nuestro equipo de soporte.',
      [{ text: 'ENTENDIDO' }]
    );
    
    // Limpiar formulario
    setName('');
    setEmail('');
    setSubject('');
    setMessage('');
  };

  const contactMethods = [
    {
      method: 'Email',
      details: 'soporte@manekicasino.com',
      icon: 'mail',
      action: () => Linking.openURL('mailto:soporte@manekicasino.com')
    },
    {
      method: 'Teléfono',
      details: '+1-800-MANEKI',
      icon: 'call',
      action: () => Linking.openURL('tel:+1800626354')
    },
    {
      method: 'WhatsApp',
      details: '+1-555-MANEKI',
      icon: 'logo-whatsapp',
      action: () => Linking.openURL('https://wa.me/1555626354')
    },
  ];

  const openPhoneCall = () => {
    Linking.openURL('tel:+1800626354').catch(() => {
      Alert.alert('Error', 'No se pudo realizar la llamada');
    });
  };

  const openEmail = () => {
    Linking.openURL('mailto:soporte@manekicasino.com').catch(() => {
      Alert.alert('Error', 'No se pudo abrir la aplicación de email');
    });
  };

  const toggleFaq = (index) => {
    setExpandedFaq(expandedFaq === index ? null : index);
  };

  return (
    <ImageBackground 
      source={require('../assets/fondologin.jpg')} 
      style={styles.background}
      blurRadius={3}
    >
      <StatusBar barStyle="light-content" backgroundColor="#8B0000" />
      
      {/* Header Mejorado */}
      <Animated.View 
        style={[
          styles.header,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }]
          }
        ]}
      >
        <View style={styles.logoContainer}>
          <Animated.View 
            style={[
              styles.logo,
              {
                transform: [{ scale: pulseAnim }]
              }
            ]}
          >
            <Ionicons name="paw" size={32} color="#FFD700" />
          </Animated.View>
          <View style={styles.titleContainer}>
            <Text style={styles.japaneseTitle}>招きカジノ</Text>
            <Text style={styles.englishTitle}>MANEKI CASINO</Text>
          </View>
        </View>
        <View style={styles.headerBadge}>
          <Text style={styles.headerBadgeText}>SOPORTE</Text>
        </View>
      </Animated.View>

      <ScrollView 
        style={styles.container} 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Título de la pantalla con animación */}
        <Animated.View 
          style={[
            styles.screenHeader,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }]
            }
          ]}
        >
          <View style={styles.titleIcon}>
            <Ionicons name="headset" size={40} color="#FFD700" />
          </View>
          <Text style={styles.screenTitle}>CENTRO DE SOPORTE</Text>
          <Text style={styles.screenSubtitle}>Estamos aquí para ayudarte</Text>
          <View style={styles.divider} />
        </Animated.View>

        {/* Métodos de contacto rápidos - Mejorado */}
        <Animated.View 
          style={[
            styles.contactMethods,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }]
            }
          ]}
        >
          <View style={styles.cardHeader}>
            <View style={styles.sectionTitleRow}>
              <Ionicons name="flash" size={20} color="#FFD700" />
              <Text style={styles.sectionTitle}>CONTACTO INMEDIATO</Text>
            </View>
            <Text style={styles.sectionSubtitle}>Elige tu método preferido</Text>
          </View>
          
          <View style={styles.contactGrid}>
            {contactMethods.map((item, index) => (
              <TouchableOpacity 
                key={index}
                style={styles.contactMethodCard}
                onPress={item.action}
                activeOpacity={0.7}
              >
                <View style={styles.contactIconContainer}>
                  <View style={styles.contactIcon}>
                    <Ionicons name={item.icon} size={28} color="#FFD700" />
                  </View>
                  <View style={styles.pulseDot} />
                </View>
                <Text style={styles.contactMethod}>{item.method}</Text>
                <Text style={styles.contactDetails}>{item.details}</Text>
                <View style={styles.contactArrow}>
                  <Ionicons name="chevron-forward" size={16} color="#FFD700" />
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </Animated.View>

        {/* Preguntas frecuentes - Mejorado con acordeón */}
        <Animated.View 
          style={[
            styles.faqSection,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }]
            }
          ]}
        >
          <View style={styles.cardHeader}>
            <View style={styles.sectionTitleRow}>
              <Ionicons name="help-buoy" size={20} color="#FFD700" />
              <Text style={styles.sectionTitle}>PREGUNTAS FRECUENTES</Text>
            </View>
            <Text style={styles.sectionSubtitle}>Encuentra respuestas rápidas</Text>
          </View>
          
          <View style={styles.faqGrid}>
            {faqItems.map((item, index) => (
              <TouchableOpacity 
                key={index}
                style={[
                  styles.faqItem,
                  expandedFaq === index && styles.faqItemExpanded
                ]}
                onPress={() => toggleFaq(index)}
                activeOpacity={0.8}
              >
                <View style={styles.faqHeader}>
                  <Ionicons 
                    name={expandedFaq === index ? "chevron-down" : "chevron-forward"} 
                    size={20} 
                    color="#FFD700" 
                  />
                  <Text style={styles.faqQuestion}>{item.question}</Text>
                </View>
                {expandedFaq === index && (
                  <Animated.View 
                    style={[
                      styles.faqAnswerContainer,
                      {
                        opacity: fadeAnim
                      }
                    ]}
                  >
                    <View style={styles.answerIcon}>
                      <Ionicons name="information-circle" size={18} color="#FF6B6B" />
                    </View>
                    <Text style={styles.faqAnswer}>{item.answer}</Text>
                  </Animated.View>
                )}
              </TouchableOpacity>
            ))}
          </View>
        </Animated.View>

        {/* Formulario de contacto - Mejorado */}
        <Animated.View 
          style={[
            styles.formSection,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }]
            }
          ]}
        >
          <View style={styles.cardHeader}>
            <View style={styles.sectionTitleRow}>
              <Ionicons name="document-text" size={20} color="#FFD700" />
              <Text style={styles.sectionTitle}>FORMULARIO DE CONTACTO</Text>
            </View>
            <Text style={styles.sectionSubtitle}>Envíanos tu consulta detallada</Text>
          </View>
          
          <View style={styles.formGrid}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>NOMBRE COMPLETO</Text>
              <View style={styles.inputWrapper}>
                <Ionicons name="person" size={20} color="#FF6B6B" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Ingresa tu nombre completo"
                  placeholderTextColor="#A0A0A0"
                  value={name}
                  onChangeText={setName}
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>EMAIL</Text>
              <View style={styles.inputWrapper}>
                <Ionicons name="mail" size={20} color="#FF6B6B" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="tu@email.com"
                  placeholderTextColor="#A0A0A0"
                  keyboardType="email-address"
                  value={email}
                  onChangeText={setEmail}
                />
              </View>
            </View>
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>ASUNTO</Text>
            <View style={styles.inputWrapper}>
              <Ionicons name="document" size={20} color="#FF6B6B" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Describe brevemente tu consulta"
                placeholderTextColor="#A0A0A0"
                value={subject}
                onChangeText={setSubject}
              />
            </View>
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>MENSAJE</Text>
            <View style={styles.messageContainer}>
              <TextInput
                style={[styles.input, styles.messageInput]}
                placeholder="Describe detalladamente tu problema o consulta..."
                placeholderTextColor="#A0A0A0"
                value={message}
                onChangeText={setMessage}
                multiline
                numberOfLines={5}
                textAlignVertical="top"
              />
              <View style={styles.messageIcon}>
                <Ionicons name="chatbubble-ellipses" size={20} color="#FF6B6B" />
              </View>
            </View>
          </View>

          <TouchableOpacity 
            style={styles.submitButton} 
            onPress={handleSubmit}
            activeOpacity={0.8}
          >
            <Text style={styles.submitButtonText}>ENVIAR MENSAJE</Text>
            <Ionicons name="send" size={20} color="#000" />
          </TouchableOpacity>
        </Animated.View>

        {/* Información de seguridad - Mejorado */}
        <Animated.View 
          style={[
            styles.securityInfo,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }]
            }
          ]}
        >
          <View style={styles.cardHeader}>
            <View style={styles.sectionTitleRow}>
              <Ionicons name="shield-checkmark" size={20} color="#FFD700" />
              <Text style={styles.sectionTitle}>SEGURIDAD Y CONFIANZA</Text>
            </View>
            <Text style={styles.sectionSubtitle}>Tu seguridad es nuestra prioridad</Text>
          </View>
          
          <View style={styles.securityGrid}>
            {[
              { icon: 'shield-checkmark', text: 'Comunicaciones encriptadas' },
              { icon: 'time', text: 'Respuesta en menos de 24h' },
              { icon: 'lock-closed', text: 'Datos protegidos' },
              { icon: 'thumbs-up', text: 'Soporte 24/7' },
            ].map((item, index) => (
              <View key={index} style={styles.securityItem}>
                <View style={styles.securityIcon}>
                  <Ionicons name={item.icon} size={22} color="#FFD700" />
                </View>
                <Text style={styles.securityText}>{item.text}</Text>
              </View>
            ))}
          </View>
        </Animated.View>

        {/* Información de contacto directa - Mejorado */}
        <Animated.View 
          style={[
            styles.directContact,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }]
            }
          ]}
        >
          <View style={styles.contactHeader}>
            <Ionicons name="star" size={24} color="#FFD700" />
            <Text style={styles.directContactTitle}>CONTACTO DIRECTO</Text>
            <Ionicons name="star" size={24} color="#FFD700" />
          </View>
          <View style={styles.directContactButtons}>
            <TouchableOpacity 
              style={styles.callButton} 
              onPress={openPhoneCall}
              activeOpacity={0.8}
            >
              <View style={styles.buttonContent}>
                <Ionicons name="call" size={22} color="#FFF" />
                <Text style={styles.callButtonText}>LLAMAR AHORA</Text>
              </View>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.emailButton} 
              onPress={openEmail}
              activeOpacity={0.8}
            >
              <View style={styles.buttonContent}>
                <Ionicons name="mail" size={22} color="#FFF" />
                <Text style={styles.emailButtonText}>ENVIAR EMAIL</Text>
              </View>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </ScrollView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
    resizeMode: 'cover',
  },
  container: {
    flex: 1,
    backgroundColor: 'rgba(15, 15, 15, 0.92)',
  },
  scrollContent: {
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingBottom: 15,
    backgroundColor: '#8B0000',
    borderBottomWidth: 3,
    borderBottomColor: '#FFD700',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logo: {
    width: 50,
    height: 50,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    borderWidth: 2,
    borderColor: '#FFD700',
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 8,
    elevation: 6,
  },
  titleContainer: {
    flex: 1,
  },
  japaneseTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#FFD700",
    textShadowColor: "rgba(0, 0, 0, 0.8)",
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
  },
  englishTitle: {
    fontSize: 13,
    color: "#FFF",
    fontWeight: "300",
    letterSpacing: 3,
    marginTop: 2,
  },
  headerBadge: {
    backgroundColor: '#FFD700',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginLeft: 10,
  },
  headerBadgeText: {
    color: '#8B0000',
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  screenHeader: {
    alignItems: 'center',
    paddingVertical: 30,
    paddingHorizontal: 20,
  },
  titleIcon: {
    marginBottom: 15,
  },
  screenTitle: {
    color: '#FFD700',
    fontSize: 28,
    fontWeight: 'bold',
    letterSpacing: 3,
    marginBottom: 8,
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  screenSubtitle: {
    color: '#FFF',
    fontSize: 16,
    opacity: 0.9,
    letterSpacing: 1.5,
    textAlign: 'center',
    marginBottom: 15,
  },
  divider: {
    width: 100,
    height: 3,
    backgroundColor: '#FFD700',
    borderRadius: 2,
  },
  contactMethods: {
    backgroundColor: 'rgba(40, 40, 40, 0.95)',
    padding: 25,
    marginHorizontal: 20,
    borderRadius: 25,
    marginBottom: 20,
    borderWidth: 2,
    borderColor: 'rgba(255, 107, 107, 0.4)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  cardHeader: {
    marginBottom: 25,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 10,
  },
  sectionTitle: {
    color: '#FFD700',
    fontSize: 20,
    fontWeight: 'bold',
    letterSpacing: 1.2,
  },
  sectionSubtitle: {
    color: '#A0A0A0',
    fontSize: 15,
    marginLeft: 30,
  },
  contactGrid: {
    gap: 15,
  },
  contactMethodCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(139, 0, 0, 0.4)',
    padding: 18,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.4)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  contactIconContainer: {
    position: 'relative',
    marginRight: 15,
  },
  contactIcon: {
    width: 55,
    height: 55,
    borderRadius: 28,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFD700',
  },
  pulseDot: {
    position: 'absolute',
    top: -2,
    right: -2,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#4CAF50',
    borderWidth: 2,
    borderColor: 'rgba(40, 40, 40, 0.95)',
  },
  contactMethod: {
    color: '#FFD700',
    fontSize: 16,
    fontWeight: 'bold',
    flex: 1,
  },
  contactDetails: {
    color: '#FFF',
    fontSize: 13,
    marginRight: 10,
  },
  contactArrow: {
    opacity: 0.7,
  },
  faqSection: {
    backgroundColor: 'rgba(40, 40, 40, 0.95)',
    padding: 25,
    marginHorizontal: 20,
    borderRadius: 25,
    marginBottom: 20,
    borderWidth: 2,
    borderColor: 'rgba(255, 107, 107, 0.4)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  faqGrid: {
    gap: 12,
  },
  faqItem: {
    backgroundColor: 'rgba(139, 0, 0, 0.3)',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.3)',
    overflow: 'hidden',
  },
  faqItemExpanded: {
    backgroundColor: 'rgba(139, 0, 0, 0.5)',
    borderColor: 'rgba(255, 215, 0, 0.6)',
  },
  faqHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  faqQuestion: {
    color: '#FFD700',
    fontSize: 15,
    fontWeight: 'bold',
    flex: 1,
    lineHeight: 20,
  },
  faqAnswerContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 215, 0, 0.2)',
    gap: 12,
  },
  answerIcon: {
    marginTop: 2,
  },
  faqAnswer: {
    color: '#FFF',
    fontSize: 14,
    lineHeight: 20,
    flex: 1,
  },
  formSection: {
    backgroundColor: 'rgba(40, 40, 40, 0.95)',
    padding: 25,
    marginHorizontal: 20,
    borderRadius: 25,
    marginBottom: 20,
    borderWidth: 2,
    borderColor: 'rgba(255, 107, 107, 0.4)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  formGrid: {
    flexDirection: 'row',
    gap: 15,
    marginBottom: 20,
  },
  inputGroup: {
    flex: 1,
  },
  inputContainer: {
    marginBottom: 20,
  },
  inputLabel: {
    color: '#E8E8E8',
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 10,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    padding: 18,
    borderRadius: 14,
    fontSize: 16,
    color: 'white',
    borderWidth: 1,
    borderColor: 'rgba(255, 107, 107, 0.4)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2,
  },
  messageContainer: {
    position: 'relative',
  },
  messageInput: {
    height: 140,
    textAlignVertical: 'top',
    paddingRight: 50,
  },
  messageIcon: {
    position: 'absolute',
    right: 15,
    top: 15,
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFD700',
    padding: 20,
    borderRadius: 16,
    marginTop: 10,
    gap: 12,
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.6,
    shadowRadius: 12,
    elevation: 8,
    borderWidth: 2,
    borderColor: 'rgba(255, 215, 0, 0.8)',
  },
  submitButtonText: {
    color: '#000',
    fontSize: 17,
    fontWeight: 'bold',
    letterSpacing: 1.5,
  },
  securityInfo: {
    backgroundColor: 'rgba(40, 40, 40, 0.95)',
    padding: 25,
    marginHorizontal: 20,
    borderRadius: 25,
    marginBottom: 20,
    borderWidth: 2,
    borderColor: 'rgba(255, 107, 107, 0.4)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  securityGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  securityItem: {
    width: '48%',
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    marginBottom: 12,
    gap: 12,
    backgroundColor: 'rgba(139, 0, 0, 0.3)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.2)',
  },
  securityIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#FFD700',
  },
  securityText: {
    color: '#FFF',
    fontSize: 13,
    flex: 1,
    fontWeight: '500',
  },
  directContact: {
    backgroundColor: 'rgba(139, 0, 0, 0.5)',
    padding: 30,
    marginHorizontal: 20,
    borderRadius: 25,
    marginBottom: 30,
    borderWidth: 3,
    borderColor: '#FFD700',
    alignItems: 'center',
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 10,
  },
  contactHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
    marginBottom: 20,
  },
  directContactTitle: {
    color: '#FFD700',
    fontSize: 20,
    fontWeight: 'bold',
    letterSpacing: 2,
    textAlign: 'center',
  },
  directContactButtons: {
    flexDirection: 'row',
    gap: 15,
    width: '100%',
  },
  callButton: {
    flex: 1,
    backgroundColor: '#4CAF50',
    padding: 18,
    borderRadius: 16,
    shadowColor: '#4CAF50',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 6,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  emailButton: {
    flex: 1,
    backgroundColor: '#FF6B6B',
    padding: 18,
    borderRadius: 16,
    shadowColor: '#FF6B6B',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 6,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  callButtonText: {
    color: '#FFF',
    fontSize: 15,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  emailButtonText: {
    color: '#FFF',
    fontSize: 15,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
});