// src/games/slots/LuckySevenSlots.js
import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Easing,
  Dimensions,
  ScrollView,
  SafeAreaView,
  Vibration,
  Alert,
  Image,
  BackHandler,
  Modal,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useCoins } from "../../context/CoinsContext";

const { width, height } = Dimensions.get("window");

// Componente para bloquear la barra de navegación
const TabBlocker = ({ isVisible, onPress }) => {
  if (!isVisible) return null;

  return (
    <TouchableOpacity 
      style={styles.tabBlocker} 
      onPress={onPress}
      activeOpacity={1}
    >
      <View style={styles.tabBlockerContent}>
        <Ionicons name="warning" size={32} color="#FFD700" />
        <Text style={styles.tabBlockerText}>
          Juego en curso{"\n"}
          <Text style={styles.tabBlockerSubtext}>
            Termina el juego primero
          </Text>
        </Text>
      </View>
    </TouchableOpacity>
  );
};

// Componente de Modal de Bloqueo - Solo imagen grande con auto-cierre de 3 segundos
const BlockModal = ({ visible, onClose }) => {
  const [fadeAnim] = useState(new Animated.Value(0));
  const [scaleAnim] = useState(new Animated.Value(0.5));
  const [slideAnim] = useState(new Animated.Value(-100));

  useEffect(() => {
    if (visible) {
      // Animación de entrada
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 600,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 120,
          friction: 8,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 700,
          easing: Easing.out(Easing.back(1.5)),
          useNativeDriver: true,
        }),
      ]).start();

      // Auto-cierre después de 3 segundos
      const timer = setTimeout(() => {
        // Animación de salida
        Animated.parallel([
          Animated.timing(fadeAnim, {
            toValue: 0,
            duration: 500,
            easing: Easing.in(Easing.cubic),
            useNativeDriver: true,
          }),
          Animated.timing(scaleAnim, {
            toValue: 0.8,
            duration: 500,
            easing: Easing.in(Easing.cubic),
            useNativeDriver: true,
          }),
          Animated.timing(slideAnim, {
            toValue: 100,
            duration: 500,
            easing: Easing.in(Easing.cubic),
            useNativeDriver: true,
          }),
        ]).start(() => {
          onClose();
        });
      }, 3000);

      return () => clearTimeout(timer);
    } else {
      // Resetear animaciones cuando no es visible
      fadeAnim.setValue(0);
      scaleAnim.setValue(0.5);
      slideAnim.setValue(-100);
    }
  }, [visible]);

  if (!visible) return null;

  return (
    <Modal
      transparent={true}
      visible={visible}
      animationType="none"
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlayTransparent}>
        <Animated.View 
          style={[
            styles.blockModalContainerTransparent,
            { 
              transform: [
                { scale: scaleAnim },
                { translateY: slideAnim }
              ],
              opacity: fadeAnim 
            }
          ]}
        >
          <Image 
            source={require("../../assets/notesalgas.png")}
            style={styles.probabilityImageLarge}
            resizeMode="contain"
          />
        </Animated.View>
      </View>
    </Modal>
  );
};

// Símbolos del juego Lucky Seven Slots con imágenes
const symbols = [
  {
    id: "seven",
    name: "Siete",
    multiplier: 50,
    image: require("../../assets/imgslots/7.png"),
    color: "#FFD700",
    rarity: "legendario",
    probability: 0.02,
    glowColor: "rgba(255, 215, 0, 0.8)"
  },
  {
    id: "clover",
    name: "Trébol",
    multiplier: 25,
    image: require("../../assets/imgslots/trebol.png"),
    color: "#06D6A0",
    rarity: "épico",
    probability: 0.04,
    glowColor: "rgba(6, 214, 160, 0.8)"
  },
  {
    id: "money",
    name: "Dinero",
    multiplier: 15,
    image: require("../../assets/imgslots/moneda.png"),
    color: "#FFD700",
    rarity: "raro",
    probability: 0.06,
    glowColor: "rgba(255, 215, 0, 0.8)"
  },
  {
    id: "dart",
    name: "Dardo",
    multiplier: 12,
    image: require("../../assets/imgslots/diamante.png"), // Usando diamante como dardo
    color: "#EF476F",
    rarity: "raro",
    probability: 0.08,
    glowColor: "rgba(239, 71, 111, 0.8)"
  },
  {
    id: "star",
    name: "Estrella",
    multiplier: 10,
    image: require("../../assets/imgslots/estrella.png"),
    color: "#FFD166",
    rarity: "común",
    probability: 0.15,
    glowColor: "rgba(255, 209, 102, 0.8)"
  },
  {
    id: "bell",
    name: "Campana",
    multiplier: 8,
    image: require("../../assets/imgslots/campana.png"),
    color: "#A78BFA",
    rarity: "común",
    probability: 0.20,
    glowColor: "rgba(167, 139, 250, 0.8)"
  },
  {
    id: "slot",
    name: "Tragaperras",
    multiplier: 6,
    image: require("../../assets/imgslots/bola.png"), // Usando bola como tragaperras
    color: "#FF6B6B",
    rarity: "común",
    probability: 0.25,
    glowColor: "rgba(255, 107, 107, 0.8)"
  },
  {
    id: "sparkle",
    name: "Destello",
    multiplier: 4,
    image: require("../../assets/imgslots/anillo.png"), // Usando anillo como destello
    color: "#4CC9F0",
    rarity: "común",
    probability: 0.20,
    glowColor: "rgba(76, 201, 240, 0.8)"
  },
];

// Función para generar símbolos ponderados
const generateWeightedSymbol = () => {
  const rand = Math.random();
  let cumulative = 0;
  
  for (const symbol of symbols) {
    cumulative += symbol.probability;
    if (rand <= cumulative) {
      return symbol;
    }
  }
  return symbols[symbols.length - 1];
};

// Componente de partículas de victoria
const WinParticle = ({ show, symbol }) => {
  const particles = Array(10).fill(0);
  const animations = useRef(particles.map(() => ({
    x: new Animated.Value(0),
    y: new Animated.Value(0),
    opacity: new Animated.Value(0),
    scale: new Animated.Value(0),
  }))).current;

  useEffect(() => {
    if (show) {
      const anims = animations.map((anim, i) => {
        const angle = (i / particles.length) * Math.PI * 2;
        const distance = 80 + Math.random() * 40;
        
        return Animated.parallel([
          Animated.timing(anim.x, {
            toValue: Math.cos(angle) * distance,
            duration: 800 + Math.random() * 400,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(anim.y, {
            toValue: Math.sin(angle) * distance,
            duration: 800 + Math.random() * 400,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.sequence([
            Animated.timing(anim.opacity, {
              toValue: 1,
              duration: 200,
              useNativeDriver: true,
            }),
            Animated.timing(anim.opacity, {
              toValue: 0,
              duration: 600,
              delay: 200,
              useNativeDriver: true,
            }),
          ]),
          Animated.sequence([
            Animated.spring(anim.scale, {
              toValue: 1,
              tension: 100,
              friction: 5,
              useNativeDriver: true,
            }),
            Animated.timing(anim.scale, {
              toValue: 0,
              duration: 600,
              delay: 200,
              useNativeDriver: true,
            }),
          ]),
        ]);
      });

      Animated.stagger(30, anims).start();
    } else {
      animations.forEach(anim => {
        anim.x.setValue(0);
        anim.y.setValue(0);
        anim.opacity.setValue(0);
        anim.scale.setValue(0);
      });
    }
  }, [show]);

  if (!show) return null;

  return (
    <View style={styles.particlesContainer} pointerEvents="none">
      {animations.map((anim, i) => (
        <Animated.View
          key={i}
          style={[
            styles.particle,
            {
              backgroundColor: symbol?.color || '#4CAF50',
              transform: [
                { translateX: anim.x },
                { translateY: anim.y },
                { scale: anim.scale },
              ],
              opacity: anim.opacity,
            },
          ]}
        />
      ))}
    </View>
  );
};

// Componente de carrete compacto
const Reel = ({ reelIndex, isSpinning, finalSymbols, spinDuration }) => {
  const spinAnim = useRef(new Animated.Value(0)).current;
  const [displaySymbols, setDisplaySymbols] = useState([]);
  
  useEffect(() => {
    const symbolStrip = [];
    for (let i = 0; i < 20; i++) {
      symbolStrip.push(generateWeightedSymbol());
    }
    if (finalSymbols) {
      symbolStrip.push(...finalSymbols);
    }
    setDisplaySymbols(symbolStrip);
  }, [finalSymbols]);

  useEffect(() => {
    if (isSpinning) {
      startSpinning();
    }
  }, [isSpinning]);

  const startSpinning = () => {
    spinAnim.setValue(0);
    
    const delay = reelIndex * 300;
    
    Animated.timing(spinAnim, {
      toValue: 1,
      duration: spinDuration + delay,
      easing: Easing.bezier(0.2, 0.1, 0.3, 1),
      useNativeDriver: true,
    }).start();
  };

  const translateY = spinAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -(displaySymbols.length - 3) * 60],
  });

  return (
    <View style={styles.reelContainer}>
      <View style={styles.reelWindow}>
        <Animated.View 
          style={[
            styles.reelStrip,
            { transform: [{ translateY }] }
          ]}
        >
          {displaySymbols.map((symbol, index) => (
            <View key={`${index}-${symbol.id}`} style={styles.symbolContainer}>
              <Image source={symbol.image} style={styles.symbolImage} />
              {!isSpinning && index >= displaySymbols.length - 3 && (
                <View style={[styles.symbolGlow, { shadowColor: symbol.glowColor }]} />
              )}
            </View>
          ))}
        </Animated.View>
      </View>
      
      <View style={styles.reelFrame} />
      
      {isSpinning && (
        <>
          <View style={styles.reelBlurTop} />
          <View style={styles.reelBlurBottom} />
        </>
      )}
    </View>
  );
};

// Animación de victoria compacta
const WinAnimation = ({ show, amount, symbol }) => {
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (show) {
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 80,
          friction: 6,
          useNativeDriver: true,
        }),
        Animated.loop(
          Animated.timing(rotateAnim, {
            toValue: 1,
            duration: 1500,
            easing: Easing.linear,
            useNativeDriver: true,
          })
        ),
      ]).start();
    } else {
      scaleAnim.setValue(0);
      rotateAnim.setValue(0);
    }
  }, [show]);

  const rotate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  if (!show) return null;

  const isJackpot = amount > 1000;

  return (
    <Animated.View
      style={[
        styles.winAnimationContainer,
        {
          transform: [{ scale: scaleAnim }],
          borderColor: symbol?.color || '#4CAF50',
        },
      ]}
    >
      <Animated.View style={{ transform: [{ rotate }] }}>
        <Ionicons 
          name={isJackpot ? "star" : "trophy"} 
          size={isJackpot ? 50 : 40} 
          color={symbol?.color || "#4CAF50"} 
        />
      </Animated.View>
      
      <Text style={[
        styles.winAnimationTitle,
        isJackpot && styles.jackpotTitle
      ]}>
        {isJackpot ? "JACKPOT" : "VICTORIA"}
      </Text>
      
      <Text style={[
        styles.winAnimationAmount,
        { color: symbol?.color || '#4CAF50' }
      ]}>
        +{amount.toLocaleString()}
      </Text>
      <Text style={styles.winAnimationCurrency}>TICKETS</Text>

      {symbol && (
        <View style={styles.winSymbolInfo}>
          <Image source={symbol.image} style={styles.winSymbolImage} />
          <Text style={[styles.winSymbolName, { color: symbol.color }]}>
            {symbol.name} x{symbol.multiplier}
          </Text>
        </View>
      )}
    </Animated.View>
  );
};

export default function LuckySevenSlots({ navigation }) {
  const { manekiCoins, tickets, addTickets, subtractCoins, canAfford } = useCoins();

  // Estados del juego
  const [reels, setReels] = useState([
    [symbols[2], symbols[3], symbols[4]],
    [symbols[1], symbols[4], symbols[5]],
    [symbols[0], symbols[2], symbols[3]],
  ]);
  const [spinning, setSpinning] = useState(false);
  const [bet, setBet] = useState(25);
  const [lastWin, setLastWin] = useState(0);
  const [winningLines, setWinningLines] = useState([]);
  const [showWin, setShowWin] = useState(false);
  const [showParticles, setShowParticles] = useState(false);
  const [currentWinSymbol, setCurrentWinSymbol] = useState(null);
  const [spinDuration] = useState(3000);
  const [showBlockModal, setShowBlockModal] = useState(false);
  const [showTabBlocker, setShowTabBlocker] = useState(false);
  const [jackpot, setJackpot] = useState(5000);

  const betAmounts = [10, 25, 50, 100];
  const buttonPulseAnim = useRef(new Animated.Value(1)).current;

  // Bloquear botón de retroceso durante el giro
  useEffect(() => {
    const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
      if (spinning) {
        setShowBlockModal(true);
        return true;
      }
      return false;
    });

    return () => backHandler.remove();
  }, [spinning]);

  // Bloquear la barra de navegación inferior durante el juego
  useEffect(() => {
    navigation.getParent()?.setOptions({
      tabBarStyle: spinning ? { display: 'none' } : {
        backgroundColor: "#1a1a1a",
        borderTopWidth: 2,
        borderTopColor: "#4CAF50",
        paddingBottom: 8,
        paddingTop: 8,
        height: 65,
      }
    });

    if (spinning) {
      const unsubscribe = navigation.getParent()?.addListener('tabPress', (e) => {
        e.preventDefault();
        setShowTabBlocker(true);
        setTimeout(() => setShowTabBlocker(false), 2000);
      });

      return () => {
        if (unsubscribe) unsubscribe();
        navigation.getParent()?.setOptions({
          tabBarStyle: {
            backgroundColor: "#1a1a1a",
            borderTopWidth: 2,
            borderTopColor: "#4CAF50",
            paddingBottom: 8,
            paddingTop: 8,
            height: 65,
          }
        });
      };
    }
  }, [navigation, spinning]);

  // Lógica de pago con 1% de probabilidad de ganar automáticamente
  const calculateWin = (finalReels, betAmount) => {
    const paylines = [
      { positions: [[0,0], [1,0], [2,0]], id: 0, name: "Superior" },
      { positions: [[0,1], [1,1], [2,1]], id: 1, name: "Central" },
      { positions: [[0,2], [1,2], [2,2]], id: 2, name: "Inferior" },
      { positions: [[0,0], [1,1], [2,2]], id: 3, name: "Diagonal ↘" },
      { positions: [[0,2], [1,1], [2,0]], id: 4, name: "Diagonal ↗" },
    ];

    let totalWin = 0;
    const winningLines = [];
    let winSymbol = null;

    // 1% de probabilidad de ganar automáticamente
    const autoWin = Math.random() < 0.01;

    if (autoWin) {
      // Victoria automática - seleccionar símbolo ganador aleatorio
      const randomSymbol = symbols[Math.floor(Math.random() * symbols.length)];
      totalWin = betAmount * randomSymbol.multiplier;
      winningLines.push(0);
      winSymbol = randomSymbol;
    } else {
      // Lógica normal del juego
      paylines.forEach(payline => {
        const lineSymbols = payline.positions.map(([reel, row]) => finalReels[reel][row]);
        const firstSymbol = lineSymbols[0];
        
        if (lineSymbols.every(symbol => symbol.id === firstSymbol.id)) {
          const winAmount = betAmount * firstSymbol.multiplier;
          totalWin += winAmount;
          winningLines.push(payline.id);
          winSymbol = firstSymbol;
        }
      });

      // Premios por combinaciones parciales (dobles)
      if (finalReels[0][1] === finalReels[1][1] || finalReels[1][1] === finalReels[2][1]) {
        const matchingSymbol = finalReels[1][1];
        const winAmount = betAmount * 3;
        totalWin += winAmount;
        winningLines.push(5);
        winSymbol = matchingSymbol;
      }
    }

    return {
      totalWin,
      winningLines,
      isWin: totalWin > 0,
      winSymbol,
      autoWin
    };
  };

  // Generar resultados aleatorios
  const generateRandomReels = () => {
    return Array(3).fill().map(() => 
      Array(3).fill().map(() => generateWeightedSymbol())
    );
  };

  const animateButton = () => {
    Animated.sequence([
      Animated.timing(buttonPulseAnim, {
        toValue: 0.9,
        duration: 50,
        useNativeDriver: true,
      }),
      Animated.spring(buttonPulseAnim, {
        toValue: 1,
        tension: 100,
        friction: 3,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const handleCloseBlockModal = () => {
    setShowBlockModal(false);
  };

  const spinReels = async () => {
    if (spinning || !canAfford(bet)) {
      if (!canAfford(bet)) {
        Alert.alert("Fondos Insuficientes", "No tienes suficientes Maneki Coins");
      }
      return;
    }

    animateButton();
    Vibration.vibrate(50);

    setSpinning(true);
    setWinningLines([]);
    setShowWin(false);
    setShowParticles(false);
    setCurrentWinSymbol(null);
    
    // Gastar coins
    subtractCoins(bet, `Apuesta en Lucky Seven Slots`);

    // Contribución al jackpot
    setJackpot((prev) => prev + bet * 0.1);

    setTimeout(() => {
      const newReels = generateRandomReels();
      setReels(newReels);

      setTimeout(() => {
        const winResult = calculateWin(newReels, bet);
        
        // Verificar jackpot (tres sietes)
        const isJackpot = 
          newReels[0][1].id === "seven" && 
          newReels[1][1].id === "seven" && 
          newReels[2][1].id === "seven";

        let finalWinAmount = winResult.totalWin;
        
        if (isJackpot) {
          finalWinAmount = jackpot;
          setJackpot(5000); // Reset jackpot
        }

        if (winResult.isWin || isJackpot) {
          setLastWin(finalWinAmount);
          setWinningLines(winResult.winningLines);
          setCurrentWinSymbol(winResult.winSymbol);
          
          setTimeout(() => {
            setShowWin(true);
            setShowParticles(true);
            // Ganar tickets
            addTickets(finalWinAmount, `Ganancia en Lucky Seven Slots`);
            
            if (isJackpot) {
              Vibration.vibrate([500, 200, 500, 200, 500]);
            } else {
              Vibration.vibrate([0, 100, 50, 100]);
            }
            
            setTimeout(() => {
              setShowWin(false);
              setShowParticles(false);
            }, 2500);
          }, 500);
        }
        
        setSpinning(false);
      }, spinDuration + 1000);
    }, 100);
  };

  const getJackpotAmount = () => {
    return jackpot;
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <BlockModal
        visible={showBlockModal}
        onClose={handleCloseBlockModal}
      />

      {/* Bloqueador de pestañas */}
      <TabBlocker 
        isVisible={showTabBlocker} 
        onPress={() => setShowTabBlocker(false)}
      />

      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        
        {/* Header Compacto - Sin flecha de retroceso */}
        <View style={styles.header}>
          <View style={styles.balanceSection}>
            <View style={styles.balanceItem}>
              <Image source={require("../../assets/dinero.png")} style={styles.coinIcon} />
              <Text style={styles.balanceText}>{manekiCoins.toLocaleString()}</Text>
            </View>
            <View style={styles.balanceItem}>
              <Image source={require("../../assets/TICKET.png")} style={styles.ticketIcon} />
              <Text style={styles.balanceText}>{tickets.toLocaleString()}</Text>
            </View>
          </View>

          {/* Espacio vacío donde antes estaba la flecha */}
          <View style={styles.emptySpace} />
        </View>

        {/* Título del Juego */}
        <View style={styles.titleSection}>
          <Text style={styles.gameTitle}>LUCKY 7 SLOTS</Text>
          <Text style={styles.jackpotAmount}>
            JACKPOT: {getJackpotAmount().toLocaleString()} TICKETS
          </Text>
        </View>

        {/* Máquina Tragamonedas Compacta */}
        <View style={styles.slotsMachine}>
          <View style={styles.machineFrame}>
            {/* Header de la Máquina */}
            <View style={styles.machineHeader}>
              <Text style={styles.machineTitle}>LUCKY 7 FORTUNE</Text>
            </View>

            {/* Área de Carretes */}
            <View style={styles.reelsArea}>
              <View style={styles.reelsContainer}>
                {reels.map((reel, index) => (
                  <Reel
                    key={index}
                    reelIndex={index}
                    isSpinning={spinning}
                    finalSymbols={reel}
                    spinDuration={spinDuration}
                  />
                ))}
              </View>

              <View style={styles.glassOverlay} />
            </View>

            {/* Panel de Información Compacto */}
            <View style={styles.infoPanel}>
              <View style={styles.infoPanelItem}>
                <Text style={styles.infoPanelLabel}>APUESTA</Text>
                <Text style={styles.infoPanelValue}>{bet}</Text>
              </View>
              <View style={styles.infoPanelDivider} />
              <View style={styles.infoPanelItem}>
                <Text style={styles.infoPanelLabel}>GANANCIA</Text>
                <Text style={[styles.infoPanelValue, styles.winValue]}>
                  {lastWin > 0 ? lastWin : '---'}
                </Text>
              </View>
              <View style={styles.infoPanelDivider} />
              <View style={styles.infoPanelItem}>
                <Text style={styles.infoPanelLabel}>JACKPOT</Text>
                <Text style={styles.infoPanelValue}>{jackpot}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Animaciones de Victoria */}
        <WinAnimation 
          show={showWin} 
          amount={lastWin}
          symbol={currentWinSymbol}
        />
        
        <WinParticle show={showParticles} symbol={currentWinSymbol} />

        {/* Panel de Control Compacto */}
        <View style={styles.controlPanel}>
          
          {/* Selector de Apuesta */}
          <View style={styles.betSelector}>
            <Text style={styles.sectionTitle}>SELECCIONAR APUESTA</Text>
            <View style={styles.betGrid}>
              {betAmounts.map(amount => {
                const canAffordBet = canAfford(amount);
                return (
                  <TouchableOpacity
                    key={amount}
                    style={[
                      styles.betButton,
                      bet === amount && styles.selectedBet,
                      (!canAffordBet || spinning) && styles.disabledBet
                    ]}
                    onPress={() => !spinning && setBet(amount)}
                    disabled={!canAffordBet || spinning}
                  >
                    <Text style={styles.betAmount}>{amount}</Text>
                    <Text style={styles.betLabel}>MC</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Botón de Giro Principal */}
          <Animated.View style={{ transform: [{ scale: buttonPulseAnim }] }}>
            <TouchableOpacity
              style={[
                styles.spinButton,
                spinning && styles.spinningButton,
                !canAfford(bet) && styles.disabledSpin
              ]}
              onPress={spinReels}
              disabled={spinning || !canAfford(bet)}
            >
              <View style={styles.spinButtonContent}>
                {spinning ? (
                  <>
                    <Ionicons name="sync" size={24} color="#FFF" />
                    <Text style={styles.spinButtonText}>GIRANDO...</Text>
                  </>
                ) : (
                  <>
                    <Ionicons name="play" size={24} color="#FFF" />
                    <Text style={styles.spinButtonText}>GIRAR</Text>
                  </>
                )}
              </View>
            </TouchableOpacity>
          </Animated.View>

          {/* Mensaje durante giro */}
          {spinning && (
            <View style={styles.spinningMessage}>
              <Text style={styles.spinningText}>
                Espera... No puedes salir durante el giro
              </Text>
            </View>
          )}
        </View>

        {/* Tabla de Pagos Compacta */}
        <View style={styles.payoutSection}>
          <Text style={styles.sectionTitle}>TABLA DE PAGOS</Text>
          
          <View style={styles.payoutGrid}>
            {symbols.map((symbol, index) => (
              <View key={symbol.id} style={styles.payoutCard}>
                <Image source={symbol.image} style={styles.payoutSymbolImage} />
                <View style={styles.payoutInfo}>
                  <Text style={styles.symbolName}>{symbol.name}</Text>
                  <Text style={[styles.multiplier, { color: symbol.color }]}>
                    x{symbol.multiplier}
                  </Text>
                </View>
              </View>
            ))}
          </View>
          <Text style={styles.payoutNote}>
            3 símbolos iguales en línea central | 2 símbolos = x3
          </Text>
          <Text style={styles.jackpotNote}>
            TRIPLE 7 = JACKPOT
          </Text>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Juega responsablemente
          </Text>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0A0A0A',
  },
  container: {
    flex: 1,
  },
  
  // Header Styles
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#1A1A1A',
    borderBottomWidth: 1,
    borderBottomColor: '#4CAF50',
  },
  emptySpace: {
    width: 40,
  },
  balanceSection: {
    flexDirection: 'row',
    gap: 8,
  },
  balanceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2A2A2A',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#4CAF50',
  },
  coinIcon: {
    width: 16,
    height: 16,
    marginRight: 4,
  },
  ticketIcon: {
    width: 16,
    height: 16,
    marginRight: 4,
  },
  balanceText: {
    color: '#4CAF50',
    fontSize: 14,
    fontWeight: 'bold',
  },

  // Title Section
  titleSection: {
    alignItems: 'center',
    paddingVertical: 15,
    backgroundColor: '#1A1A1A',
    marginHorizontal: 12,
    marginTop: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#4CAF50',
  },
  gameTitle: {
    color: '#4CAF50',
    fontSize: 20,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  jackpotAmount: {
    color: '#FFD700',
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 4,
  },

  // Slot Machine Styles
  slotsMachine: {
    margin: 12,
  },
  machineFrame: {
    backgroundColor: '#1a1a1a',
    borderRadius: 15,
    overflow: 'hidden',
    borderWidth: 3,
    borderColor: '#4CAF50',
  },
  machineHeader: {
    backgroundColor: '#4CAF50',
    paddingVertical: 8,
    alignItems: 'center',
  },
  machineTitle: {
    color: '#000',
    fontSize: 16,
    fontWeight: 'bold',
  },
  
  // Reels Area
  reelsArea: {
    backgroundColor: '#2a2a2a',
    height: 180,
    position: 'relative',
    paddingVertical: 8,
  },
  reelsContainer: {
    flexDirection: 'row',
    height: '100%',
    paddingHorizontal: 10,
    gap: 8,
    justifyContent: 'center',
  },
  reelContainer: {
    flex: 1,
    maxWidth: 90,
    backgroundColor: '#2A2A2A',
    borderRadius: 8,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#4CAF50',
  },
  reelWindow: {
    height: '100%',
    overflow: 'hidden',
  },
  reelStrip: {
    alignItems: 'center',
  },
  symbolContainer: {
    width: '100%',
    height: 60,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#2a2a2a',
    borderBottomWidth: 1,
    borderBottomColor: '#3A3A3A',
  },
  symbolImage: {
    width: 35,
    height: 35,
    resizeMode: 'contain',
  },
  symbolGlow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 10,
  },
  reelFrame: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderWidth: 1,
    borderColor: '#4CAF50',
    borderRadius: 6,
    pointerEvents: 'none',
  },
  reelBlurTop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 20,
    backgroundColor: 'rgba(42, 42, 42, 0.8)',
  },
  reelBlurBottom: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 20,
    backgroundColor: 'rgba(42, 42, 42, 0.8)',
  },
  glassOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255,255,255,0.02)',
    pointerEvents: 'none',
  },

  // Info Panel
  infoPanel: {
    flexDirection: 'row',
    backgroundColor: '#000',
    paddingVertical: 10,
    paddingHorizontal: 15,
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  infoPanelItem: {
    alignItems: 'center',
    flex: 1,
  },
  infoPanelLabel: {
    color: '#4CAF50',
    fontSize: 10,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  infoPanelValue: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  winValue: {
    color: '#FFD700',
  },
  infoPanelDivider: {
    width: 1,
    height: 25,
    backgroundColor: '#4CAF50',
  },

  // Win Animation
  winAnimationContainer: {
    position: 'absolute',
    top: '30%',
    left: '10%',
    right: '10%',
    padding: 20,
    borderRadius: 15,
    alignItems: 'center',
    borderWidth: 3,
    backgroundColor: 'rgba(0,0,0,0.95)',
    zIndex: 1000,
  },
  winAnimationTitle: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 8,
    textAlign: 'center',
  },
  jackpotTitle: {
    fontSize: 22,
    color: '#FFD700',
  },
  winAnimationAmount: {
    fontSize: 28,
    fontWeight: 'bold',
    marginTop: 4,
  },
  winAnimationCurrency: {
    color: '#FFF',
    fontSize: 12,
    marginTop: 2,
    opacity: 0.8,
  },
  winSymbolInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    gap: 8,
  },
  winSymbolImage: {
    width: 30,
    height: 30,
    resizeMode: 'contain',
  },
  winSymbolName: {
    fontSize: 14,
    fontWeight: 'bold',
  },

  // Particles
  particlesContainer: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    width: 0,
    height: 0,
    zIndex: 999,
  },
  particle: {
    position: 'absolute',
    width: 8,
    height: 8,
    borderRadius: 4,
  },

  // Control Panel
  controlPanel: {
    padding: 12,
  },
  betSelector: {
    marginBottom: 12,
  },
  sectionTitle: {
    color: '#4CAF50',
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
  },
  betGrid: {
    flexDirection: 'row',
    gap: 6,
  },
  betButton: {
    flex: 1,
    backgroundColor: '#2A2A2A',
    borderRadius: 8,
    paddingVertical: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#444',
  },
  selectedBet: {
    borderColor: '#4CAF50',
    backgroundColor: 'rgba(76, 175, 80, 0.1)',
  },
  disabledBet: {
    opacity: 0.4,
  },
  betAmount: {
    color: '#4CAF50',
    fontSize: 14,
    fontWeight: 'bold',
  },
  betLabel: {
    color: '#4CAF50',
    fontSize: 10,
    opacity: 0.8,
  },

  // Spin Button
  spinButton: {
    backgroundColor: '#4CAF50',
    borderRadius: 15,
    paddingVertical: 14,
    marginBottom: 8,
  },
  spinButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  spinButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  spinningButton: {
    opacity: 0.7,
  },
  disabledSpin: {
    opacity: 0.5,
  },

  // Spinning Message
  spinningMessage: {
    backgroundColor: 'rgba(76, 175, 80, 0.1)',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#4CAF50',
  },
  spinningText: {
    color: '#4CAF50',
    fontSize: 11,
    textAlign: 'center',
    fontWeight: 'bold',
  },

  // Payout Section
  payoutSection: {
    backgroundColor: '#1A1A1A',
    margin: 12,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#4CAF50',
  },
  payoutGrid: {
    gap: 6,
  },
  payoutCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2A2A2A',
    padding: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#444',
  },
  payoutSymbolImage: {
    width: 35,
    height: 35,
    resizeMode: 'contain',
    marginRight: 10,
  },
  payoutInfo: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  symbolName: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  multiplier: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  payoutNote: {
    color: '#FFF',
    fontSize: 10,
    textAlign: 'center',
    opacity: 0.7,
    marginTop: 8,
  },
  jackpotNote: {
    color: '#FFD700',
    fontSize: 12,
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 4,
  },

  // Footer
  footer: {
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: 12,
    backgroundColor: '#1A1A1A',
    marginTop: 8,
  },
  footerText: {
    color: '#FFF',
    fontSize: 11,
    opacity: 0.7,
  },

  // Estilos para el modal transparente (solo imagen)
  modalOverlayTransparent: {
    flex: 1,
    backgroundColor: 'transparent',
    justifyContent: "center",
    alignItems: "center",
  },
  blockModalContainerTransparent: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: 'transparent',
  },
  probabilityImageLarge: {
    width: width * 0.8,
    height: height * 0.6,
    maxWidth: 400,
    maxHeight: 400,
  },

  // Estilos para el bloqueo de navegación
  tabBlocker: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 9999,
  },
  tabBlockerContent: {
    backgroundColor: '#1a1a1a',
    padding: 24,
    borderRadius: 16,
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#4CAF50',
    maxWidth: '80%',
  },
  tabBlockerText: {
    color: '#4CAF50',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 12,
    lineHeight: 24,
  },
  tabBlockerSubtext: {
    fontSize: 14,
    fontWeight: 'normal',
    color: '#FFF',
  },
});