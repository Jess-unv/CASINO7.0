// src/games/table/ScratchCards.js
import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Easing,
  Dimensions,
  Alert,
  ScrollView,
  SafeAreaView,
  Image,
  BackHandler,
  Modal,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useCoins } from "../../context/CoinsContext";
import ConfettiCannon from 'react-native-confetti-cannon';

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

// Componente de Modal de Bloqueo
const BlockModal = ({ visible, onClose }) => {
  const [fadeAnim] = useState(new Animated.Value(0));
  const [scaleAnim] = useState(new Animated.Value(0.5));
  const [slideAnim] = useState(new Animated.Value(-100));

  useEffect(() => {
    if (visible) {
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

      const timer = setTimeout(() => {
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

// Componente de animación de victoria con confeti
const WinAnimation = ({ show, tickets }) => {
  const [scaleAnim] = useState(new Animated.Value(0));
  const [rotateAnim] = useState(new Animated.Value(0));
  const [pulseAnim] = useState(new Animated.Value(1));

  useEffect(() => {
    if (show) {
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 100,
          friction: 8,
          useNativeDriver: true,
        }),
        Animated.loop(
          Animated.sequence([
            Animated.timing(pulseAnim, {
              toValue: 1.2,
              duration: 600,
              useNativeDriver: true,
            }),
            Animated.timing(pulseAnim, {
              toValue: 1,
              duration: 600,
              useNativeDriver: true,
            }),
          ])
        ),
        Animated.loop(
          Animated.timing(rotateAnim, {
            toValue: 1,
            duration: 3000,
            easing: Easing.linear,
            useNativeDriver: true,
          })
        ),
      ]).start();
    } else {
      scaleAnim.setValue(0);
      rotateAnim.setValue(0);
      pulseAnim.setValue(1);
    }
  }, [show]);

  const rotateInterpolation = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });

  if (!show) return null;

  return (
    <Animated.View
      style={[
        styles.animationContainer,
        styles.winAnimation,
        {
          transform: [{ scale: scaleAnim }, { scale: pulseAnim }],
        },
      ]}
    >
      <Animated.View
        style={{
          transform: [{ rotate: rotateInterpolation }],
        }}
      >
        <Ionicons name="trophy" size={60} color="#FFD700" />
      </Animated.View>
      <Text style={styles.winText}>¡GANASTE!</Text>
      <Text style={styles.winTickets}>+{tickets} TICKETS</Text>
    </Animated.View>
  );
};

// Componente de Suerte Aumentada
const LuckBoostImage = ({ show, winStreak, onHide }) => {
  const [fadeAnim] = useState(new Animated.Value(0));
  const [scaleAnim] = useState(new Animated.Value(0.5));

  useEffect(() => {
    if (show) {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 150,
          friction: 5,
          useNativeDriver: true,
        }),
      ]).start();

      const timer = setTimeout(() => {
        onHide();
      }, 3000);

      return () => clearTimeout(timer);
    } else {
      fadeAnim.setValue(0);
      scaleAnim.setValue(0.5);
    }
  }, [show]);

  if (!show) return null;

  const getImageSource = () => {
    if (winStreak >= 8) {
      return require("../../assets/suertex50.png");
    } else if (winStreak >= 5) {
      return require("../../assets/suertex20.png");
    } else {
      return require("../../assets/suertex10.png");
    }
  };

  return (
    <Animated.View
      style={[
        styles.luckBoostImageContainer,
        {
          opacity: fadeAnim,
          transform: [{ scale: scaleAnim }],
        },
      ]}
    >
      <Image 
        source={getImageSource()} 
        style={styles.luckBoostImageLarge}
        resizeMode="contain"
      />
    </Animated.View>
  );
};

// Mapeo de símbolos a imágenes
const symbolImages = {
  MONEDA: require("../../assets/imgslots/moneda.png"),
  DIAMANTE: require("../../assets/imgslots/diamante.png"),
  CORONA: require("../../assets/imgslots/corona.png"),
  TREBOL: require("../../assets/imgslots/trebol.png"),
  DARDO: require("../../assets/imgslots/dardo.png"),
  ESTRELLA: require("../../assets/imgslots/estrella.png"),
  CEREZA: require("../../assets/imgslots/cereza.png"),
  SANDIA: require("../../assets/imgslots/sandia.png"),
  UVA: require("../../assets/imgslots/uva.png"),
  NARANJA: require("../../assets/imgslots/naranja.png"),
  MANZANA: require("../../assets/imgslots/manzana.png"),
  LIMON: require("../../assets/imgslots/limon.png"),
};

// Componente de celda de tarjeta de rascar
const ScratchCell = ({ symbol, isScratched, onPress, disabled, cellAnim }) => {
  const cellAnimation = {
    transform: [
      {
        scale: cellAnim.interpolate({
          inputRange: [0, 1],
          outputRange: [0.8, 1],
        }),
      },
    ],
    opacity: cellAnim,
  };

  return (
    <TouchableOpacity
      style={[styles.cell, disabled && styles.disabledCell]}
      onPress={onPress}
      disabled={disabled}
    >
      <Animated.View style={[styles.cellInner, cellAnimation]}>
        {isScratched ? (
          <View style={styles.symbolContainer}>
            <Image 
              source={symbolImages[symbol]} 
              style={styles.symbolImage}
              resizeMode="contain"
            />
          </View>
        ) : (
          <View style={styles.scratchArea}>
            <Ionicons name="diamond" size={24} color="#8B0000" />
            <Text style={styles.scratchText}>RASPAR</Text>
          </View>
        )}
      </Animated.View>
    </TouchableOpacity>
  );
};

// Tabla de premios de tickets para Scratch Cards - SOLO TRIPLES
const getTicketRewards = (betAmount, symbol) => {
  const baseRewards = {
    10: 50,
    25: 125,
    50: 250,
    100: 500,
  };

  const baseTickets = baseRewards[betAmount] || 0;

  // Multiplicadores por símbolo (SOLO PARA TRIPLES)
  const multipliers = {
    MONEDA: 2.0,    // x2
    DIAMANTE: 1.8,  // x1.8
    CORONA: 1.6,    // x1.6
    TREBOL: 1.4,    // x1.4
    DARDO: 1.4,     // x1.4
    ESTRELLA: 1.4,  // x1.4
    CEREZA: 1.2,    // x1.2
    SANDIA: 1.2,    // x1.2
    UVA: 1.2,       // x1.2
    NARANJA: 1.0,   // x1.0
    MANZANA: 1.0,   // x1.0
    LIMON: 1.0,     // x1.0
  };

  return Math.floor(baseTickets * (multipliers[symbol] || 1.0));
};

export default function ScratchCards({ navigation }) {
  const {
    manekiCoins,
    tickets,
    subtractCoins,
    addTickets,
    canAfford,
  } = useCoins();

  const [bet, setBet] = useState(0);
  const [card, setCard] = useState([]);
  const [scratched, setScratched] = useState([]);
  const [gameState, setGameState] = useState("buying");
  const [message, setMessage] = useState("COMPRE UNA TARJETA");
  const [showWinAnimation, setShowWinAnimation] = useState(false);
  const [ticketsWon, setTicketsWon] = useState(0);
  const [showBlockModal, setShowBlockModal] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [cellAnims] = useState([]);
  
  // Estados para racha de victorias
  const [winStreak, setWinStreak] = useState(0);
  const [showLuckBoost, setShowLuckBoost] = useState(false);

  // Estados para controlar la navegación
  const [gameInProgress, setGameInProgress] = useState(false);
  const [showTabBlocker, setShowTabBlocker] = useState(false);

  const messageAnim = useRef(new Animated.Value(0)).current;
  const [pulseAnim] = useState(new Animated.Value(1));
  const navigationListener = useRef(null);
  const backHandler = useRef(null);

  const symbols = ["MONEDA", "DIAMANTE", "CORONA", "TREBOL", "DARDO", "ESTRELLA", "CEREZA", "SANDIA", "UVA", "NARANJA", "MANZANA", "LIMON"];

  // Inicializar animaciones para cada celda
  useEffect(() => {
    cellAnims.length = 0;
    for (let i = 0; i < 9; i++) {
      cellAnims.push(new Animated.Value(0));
    }
  }, []);

  // Efecto para bloquear la barra inferior
  useEffect(() => {
    navigation.getParent()?.setOptions({
      tabBarStyle: gameInProgress ? { display: 'none' } : {
        backgroundColor: "#1a1a1a",
        borderTopWidth: 2,
        borderTopColor: "#FFD700",
        paddingBottom: 8,
        paddingTop: 8,
        height: 65,
      }
    });

    if (gameInProgress) {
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
            borderTopColor: "#FFD700",
            paddingBottom: 8,
            paddingTop: 8,
            height: 65,
          }
        });
      };
    }
  }, [navigation, gameInProgress]);

  // Manejar navegación y botón de retroceso
  useEffect(() => {
    backHandler.current = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        if (gameState === "scratching" || gameInProgress) {
          setShowBlockModal(true);
          return true;
        }
        return false;
      }
    );

    navigationListener.current = navigation.addListener('beforeRemove', (e) => {
      if (gameState === "scratching" || gameInProgress) {
        e.preventDefault();
        setShowBlockModal(true);
      }
    });

    return () => {
      if (backHandler.current?.remove) backHandler.current.remove();
      if (navigationListener.current) navigationListener.current();
    };
  }, [navigation, gameState, gameInProgress]);

  // Función para animar celdas
  const animateCell = (cellIndex, delay = 0) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        Animated.sequence([
          Animated.timing(cellAnims[cellIndex], {
            toValue: 1,
            duration: 300,
            easing: Easing.out(Easing.back(1.5)),
            useNativeDriver: true,
          }),
        ]).start(resolve);
      }, delay);
    });
  };

  const animateMessage = () => {
    messageAnim.setValue(0);
    Animated.spring(messageAnim, {
      toValue: 1,
      friction: 8,
      tension: 40,
      useNativeDriver: true,
    }).start();
  };

  const pulseAnimation = () => {
    Animated.sequence([
      Animated.timing(pulseAnim, {
        toValue: 1.1,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(pulseAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const triggerWinAnimation = (tickets) => {
    setTicketsWon(tickets);
    setShowWinAnimation(true);
    setShowConfetti(true);
    
    setTimeout(() => {
      setShowWinAnimation(false);
    }, 3000);
    
    setTimeout(() => {
      setShowConfetti(false);
    }, 5000);
  };

  const handleCloseBlockModal = () => {
    setShowBlockModal(false);
  };

  const handleHideLuckBoost = () => {
    setShowLuckBoost(false);
  };

  // Verificar y mostrar boost de suerte basado en racha de victorias
  const checkAndShowLuckBoost = () => {
    if (winStreak >= 3) {
      setShowLuckBoost(true);
    }
  };

  const buyCard = async (amount) => {
    if (!canAfford(amount)) {
      Alert.alert("Fondos Insuficientes", "No tienes suficientes Maneki Coins");
      return;
    }

    // Marcar que el juego está en progreso
    setGameInProgress(true);

    // Mostrar boost de suerte si hay racha de victorias
    if (winStreak >= 3) {
      setShowLuckBoost(true);
      await new Promise(resolve => setTimeout(resolve, 2000));
    }

    setBet(amount);
    subtractCoins(amount, `Compra de tarjeta de rascar`);
    setGameState("generating");
    setMessage("GENERANDO TARJETA...");
    animateMessage();

    // Generar tarjeta después de un breve delay
    setTimeout(() => {
      const newCard = [];
      for (let i = 0; i < 9; i++) {
        newCard.push(symbols[Math.floor(Math.random() * symbols.length)]);
      }
      
      setCard(newCard);
      setScratched([]);
      setGameState("scratching");
      
      animateMessage();

      // Animar todas las celdas
      cellAnims.forEach((anim, index) => {
        animateCell(index, index * 100);
      });
    }, 1000);
  };

  const scratch = async (index) => {
    if (scratched.includes(index) || gameState !== "scratching") return;
    
    // Animar la celda que se está raspando
    await animateCell(index);
    
    const newScratched = [...scratched, index];
    setScratched(newScratched);
    
    // Verificar si todas las casillas están raspadas
    if (newScratched.length === 3) {
      setTimeout(() => {
        checkWin(newScratched);
      }, 500);
    }
  };

  const checkWin = async (scratchedIndices) => {
    const revealedSymbols = scratchedIndices.map(idx => card[idx]);
    const uniqueSymbols = [...new Set(revealedSymbols)];
    
    // SOLO GANA SI SON 3 SÍMBOLOS IGUALES
    if (uniqueSymbols.length === 1) {
      const winningSymbol = revealedSymbols[0];
      const ticketReward = getTicketRewards(bet, winningSymbol);
      
      await addTickets(ticketReward, `Premio tarjeta de rascar - Triple ${winningSymbol}`);
      
      setGameState("ended");
      setGameInProgress(false);
      setMessage(`¡TRIPLE! +${ticketReward} TICKETS`);
      
      // Aumentar racha de victorias
      setWinStreak(prev => prev + 1);
      triggerWinAnimation(ticketReward);
      
      // Verificar boost de suerte después de ganar
      setTimeout(() => {
        checkAndShowLuckBoost();
      }, 1500);
    } else {
      // PIERDE SI NO SON 3 IGUALES
      setGameState("ended");
      setGameInProgress(false);
      setMessage("NO HAY TRIPLE - SIGUE INTENTANDO");
      // Reset racha al perder
      setWinStreak(0);
    }
    
    animateMessage();
  };

  const revealAll = async () => {
    if (gameState !== "scratching") return;
    
    // Animar todas las celdas restantes
    const remainingCells = [0, 1, 2, 3, 4, 5, 6, 7, 8].filter(idx => !scratched.includes(idx));
    
    for (let i = 0; i < remainingCells.length; i++) {
      await animateCell(remainingCells[i], i * 100);
    }
    
    setScratched([0, 1, 2, 3, 4, 5, 6, 7, 8]);
    
    setTimeout(() => {
      checkWin([0, 1, 2]); // Solo verifica las primeras 3 para premio
    }, 500);
  };

  const resetGame = () => {
    setBet(0);
    setCard([]);
    setScratched([]);
    setGameState("buying");
    setMessage("COMPRE UNA TARJETA");
    setShowWinAnimation(false);
    setTicketsWon(0);
    setShowConfetti(false);
    setGameInProgress(false);
    // NO resetear la racha de victorias aquí
    cellAnims.forEach(anim => anim.setValue(0));
    animateMessage();
  };

  const renderCell = (symbol, index) => {
    const cellAnim = cellAnims[index] || new Animated.Value(0);
    
    return (
      <ScratchCell
        key={index}
        symbol={symbol}
        isScratched={scratched.includes(index)}
        onPress={() => scratch(index)}
        disabled={scratched.includes(index) || gameState !== "scratching"}
        cellAnim={cellAnim}
      />
    );
  };

  const betAmounts = [10, 25, 50, 100];

  return (
    <SafeAreaView style={styles.safeArea}>
      <WinAnimation show={showWinAnimation} tickets={ticketsWon} />
      
      {/* Confetti Cannon */}
      {showConfetti && (
        <ConfettiCannon
          count={200}
          origin={{x: width / 2, y: 0}}
          autoStart={true}
          fadeOut={true}
          fallSpeed={3000}
          explosionSpeed={500}
        />
      )}
      
      <BlockModal visible={showBlockModal} onClose={handleCloseBlockModal} />

      <LuckBoostImage 
        show={showLuckBoost} 
        winStreak={winStreak}
        onHide={handleHideLuckBoost}
      />

      {/* Bloqueador de pestañas */}
      <TabBlocker 
        isVisible={showTabBlocker} 
        onPress={() => setShowTabBlocker(false)}
      />

      {/* Indicador de juego en progreso */}
      {gameInProgress && (
        <View style={styles.gameInProgressIndicator}>
          <Ionicons name="lock-closed" size={16} color="#FFF" />
          <Text style={styles.gameInProgressText}>
            JUEGO EN CURSO - NO PUEDES SALIR
          </Text>
        </View>
      )}

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Header Compacto */}
        <View style={styles.header}>
          <View style={styles.balances}>
            <View style={styles.balanceItem}>
              <Image source={require("../../assets/dinero.png")} style={styles.balanceIcon} />
              <Text style={styles.balanceText}>{manekiCoins.toLocaleString()}</Text>
            </View>
            <View style={styles.balanceItem}>
              <Image source={require("../../assets/TICKET.png")} style={styles.balanceIcon} />
              <Text style={styles.balanceText}>{tickets.toLocaleString()}</Text>
            </View>
            {/* Indicador de RACHA DE VICTORIAS */}
            {winStreak > 0 && (
              <View style={styles.streakIndicator}>
                <Ionicons name="trophy" size={14} color="#FFD700" />
                <Text style={styles.streakText}>Racha: {winStreak}</Text>
              </View>
            )}
          </View>

          <View style={styles.emptySpace} />
        </View>

        {/* Título del Juego */}
        <View style={styles.titleContainer}>
          <Text style={styles.title}>TARJETAS DE RASCAR</Text>
          
        </View>

        {/* Tarjeta de rasca y gana */}
        {card.length > 0 && (
          <View style={styles.cardContainer}>
            <View style={styles.cardHeader}>
              
              <View style={styles.scratchCounter}>
                <Text style={styles.scratchCounterText}>
                  Raspadas: {scratched.length}/3
                </Text>
              </View>
            </View>
            
            <View style={styles.cardGrid}>
              {card.map((symbol, index) => renderCell(symbol, index))}
            </View>
          </View>
        )}

        {/* Mensaje del Juego */}
        <Animated.View style={[styles.messageContainer, { transform: [{ scale: messageAnim }] }]}>
          <Text style={styles.message}>{message}</Text>
          {ticketsWon > 0 && (
            <View style={styles.ticketsWonContainer}>
              <Text style={styles.ticketsWonText}>+{ticketsWon} TICKETS</Text>
            </View>
          )}
        </Animated.View>

        {/* Controles del Juego */}
        <View style={styles.controls}>
          {gameState === "buying" && (
            <View style={styles.betContainer}>
              <Text style={styles.betTitle}>SELECCIONE SU APUESTA</Text>
              
              <View style={styles.betAmounts}>
                {betAmounts.map((amount) => (
                  <TouchableOpacity
                    key={amount}
                    style={[
                      styles.betAmountButton,
                      !canAfford(amount) && styles.disabledButton,
                      bet === amount && styles.selectedBet,
                    ]}
                    onPress={() => {
                      if (canAfford(amount)) {
                        setBet(amount);
                        pulseAnimation();
                      }
                    }}
                    disabled={!canAfford(amount)}
                  >
                    <Text style={styles.betAmountText}>{amount.toLocaleString()}</Text>
                    <Text style={styles.ticketRewardText}>
                      HASTA {getTicketRewards(amount, "MONEDA")} TICKETS
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <View style={styles.betActions}>
                <Text style={styles.currentBet}>
                  {bet > 0 ? `APUESTA: ${bet.toLocaleString()} MC` : "SELECCIONE MONTO"}
                </Text>
                
                <TouchableOpacity
                  style={[styles.actionButton, styles.startButton, bet === 0 && styles.disabledButton]}
                  onPress={() => buyCard(bet)}
                  disabled={bet === 0}
                >
                  <Ionicons name="play" size={18} color="#FFF" />
                  <Text style={styles.actionButtonText}>COMPRAR TARJETA</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {gameState === "scratching" && (
            <View style={styles.gameActions}>
              <TouchableOpacity style={[styles.actionButton, styles.revealButton]} onPress={revealAll}>
                <Ionicons name="eye" size={18} color="#FFF" />
                <Text style={styles.actionButtonText}>REVELAR TODO</Text>
              </TouchableOpacity>
            </View>
          )}

          {gameState === "ended" && (
            <View style={styles.endActions}>
              <TouchableOpacity style={[styles.actionButton, styles.playAgainButton]} onPress={resetGame}>
                <Ionicons name="refresh" size={18} color="#FFF" />
                <Text style={styles.actionButtonText}>COMPRAR OTRA</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Mostrar mensaje cuando se está generando la tarjeta */}
          {(gameState === "generating" || gameState === "scratching") && (
            <View style={styles.statusContainer}>
              <Text style={styles.statusText}>
                {gameState === "generating" ? "GENERANDO TARJETA..." : "RASPE LAS AREAS..."}
              </Text>
            </View>
          )}
        </View>

        {/* Tabla de Pagos - SOLO TRIPLES */}
        <View style={styles.payouts}>
          <Text style={styles.payoutsTitle}>TABLA DE PREMIOS - SOLO TRIPLES</Text>
          
          <View style={styles.payoutGrid}>
            <View style={styles.payoutRow}>
              <View style={styles.payoutSymbols}>
                <Image source={symbolImages.MONEDA} style={styles.payoutIcon} />
                <Image source={symbolImages.MONEDA} style={styles.payoutIcon} />
                <Image source={symbolImages.MONEDA} style={styles.payoutIcon} />
              </View>
              <Text style={styles.payoutMultiplier}>HASTA {getTicketRewards(100, "MONEDA")} TICKETS</Text>
            </View>
            <View style={styles.payoutRow}>
              <View style={styles.payoutSymbols}>
                <Image source={symbolImages.DIAMANTE} style={styles.payoutIcon} />
                <Image source={symbolImages.DIAMANTE} style={styles.payoutIcon} />
                <Image source={symbolImages.DIAMANTE} style={styles.payoutIcon} />
              </View>
              <Text style={styles.payoutMultiplier}>HASTA {getTicketRewards(100, "DIAMANTE")} TICKETS</Text>
            </View>
            <View style={styles.payoutRow}>
              <View style={styles.payoutSymbols}>
                <Image source={symbolImages.CORONA} style={styles.payoutIcon} />
                <Image source={symbolImages.CORONA} style={styles.payoutIcon} />
                <Image source={symbolImages.CORONA} style={styles.payoutIcon} />
              </View>
              <Text style={styles.payoutMultiplier}>HASTA {getTicketRewards(100, "CORONA")} TICKETS</Text>
            </View>
            <View style={styles.payoutInfo}>
              <Text style={styles.payoutInfoText}>
                
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.bottomSpacer} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#0A0A0A",
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 12,
    paddingTop: 8,
    paddingBottom: 15,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  balances: {
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
  },
  balanceItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1A1A1A",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#333",
    gap: 6,
    minWidth: 80,
  },
  balanceIcon: {
    width: 18,
    height: 18,
    resizeMode: "contain",
  },
  balanceText: {
    color: "#FFD700",
    fontSize: 13,
    fontWeight: "bold",
  },
  streakIndicator: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(16, 185, 129, 0.6)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#FFD700",
    gap: 4,
  },
  streakText: {
    color: "#FFD700",
    fontSize: 11,
    fontWeight: "bold",
  },
  emptySpace: {
    width: 70,
  },
  titleContainer: {
    alignItems: "center",
    marginBottom: 16,
  },
  title: {
    color: "#FFD700",
    fontSize: 20,
    fontWeight: "bold",
    textAlign: "center",
  },
  subtitle: {
    color: "#FF6B6B",
    fontSize: 12,
    fontWeight: "bold",
    textAlign: "center",
    marginTop: 4,
  },
  cardContainer: {
    backgroundColor: "rgba(139, 0, 0, 0.9)",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: "#FFD700",
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  cardTitle: {
    color: "#FFF",
    fontSize: 14,
    fontWeight: "bold",
    flex: 1,
  },
  scratchCounter: {
    backgroundColor: "rgba(255, 215, 0, 0.2)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#FFD700",
  },
  scratchCounterText: {
    color: "#FFD700",
    fontSize: 11,
    fontWeight: "bold",
  },
  cardGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 6,
  },
  cell: {
    width: 70,
    height: 70,
    backgroundColor: "#FFD700",
    borderRadius: 8,
    margin: 2,
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
  },
  cellInner: {
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 8,
    overflow: "hidden",
  },
  symbolContainer: {
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#FFF",
    padding: 8,
  },
  symbolImage: {
    width: "80%",
    height: "80%",
  },
  scratchArea: {
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#8B0000",
  },
  scratchText: {
    color: "#FFF",
    fontSize: 10,
    fontWeight: "bold",
    marginTop: 4,
  },
  disabledCell: {
    opacity: 0.7,
  },
  messageContainer: {
    alignItems: "center",
    marginVertical: 10,
    padding: 12,
    backgroundColor: "rgba(26, 26, 26, 0.95)",
    borderRadius: 8,
    borderWidth: 2,
    borderColor: "#FFD700",
    minHeight: 50,
    justifyContent: "center",
  },
  message: {
    color: "#FFD700",
    fontSize: 13,
    fontWeight: "bold",
    textAlign: "center",
  },
  ticketsWonContainer: {
    marginTop: 4,
    backgroundColor: "rgba(16, 185, 129, 0.2)",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#10B981",
  },
  ticketsWonText: {
    color: "#10B981",
    fontSize: 11,
    fontWeight: "bold",
  },
  controls: {
    marginTop: 8,
  },
  betContainer: {
    alignItems: "center",
  },
  betTitle: {
    color: "#FFF",
    fontSize: 14,
    fontWeight: "bold",
    marginBottom: 12,
    textAlign: "center",
  },
  betAmounts: {
    flexDirection: "row",
    justifyContent: "center",
    flexWrap: "wrap",
    marginBottom: 12,
    gap: 6,
  },
  betAmountButton: {
    backgroundColor: "#2A2A2A",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#444",
    minWidth: 65,
  },
  selectedBet: {
    borderColor: "#FFD700",
    backgroundColor: "rgba(255, 215, 0, 0.15)",
  },
  betAmountText: {
    color: "#FFD700",
    fontSize: 12,
    fontWeight: "bold",
  },
  ticketRewardText: {
    color: "#10B981",
    fontSize: 9,
    marginTop: 2,
    fontWeight: "600",
    textAlign: "center",
  },
  betActions: {
    width: "100%",
    alignItems: "center",
    gap: 8,
  },
  currentBet: {
    color: "#FFD700",
    fontSize: 12,
    fontWeight: "bold",
    textAlign: "center",
    backgroundColor: "rgba(139, 0, 0, 0.4)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#FFD700",
  },
  gameActions: {
    alignItems: "center",
  },
  endActions: {
    alignItems: "center",
  },
  statusContainer: {
    alignItems: "center",
    padding: 12,
    backgroundColor: "rgba(26, 26, 26, 0.95)",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#333",
  },
  statusText: {
    color: "#FFD700",
    fontSize: 12,
    fontWeight: "bold",
    textAlign: "center",
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 2,
    gap: 6,
    justifyContent: "center",
  },
  startButton: {
    backgroundColor: "#10B981",
    borderColor: "#059669",
  },
  revealButton: {
    backgroundColor: "#2563EB",
    borderColor: "#1D4ED8",
  },
  playAgainButton: {
    backgroundColor: "#10B981",
    borderColor: "#059669",
    paddingHorizontal: 20,
  },
  actionButtonText: {
    color: "#FFF",
    fontWeight: "bold",
    fontSize: 11,
  },
  bottomSpacer: {
    height: 10,
  },
  disabledButton: {
    backgroundColor: "#1A1A1A",
    borderColor: "#333",
    opacity: 0.5,
  },
  payouts: {
    backgroundColor: "rgba(26, 26, 26, 0.95)",
    borderRadius: 10,
    padding: 12,
    marginTop: 8,
    borderWidth: 1,
    borderColor: "#333",
  },
  payoutsTitle: {
    color: "#FFD700",
    fontSize: 14,
    fontWeight: "bold",
    marginBottom: 10,
    textAlign: "center",
  },
  payoutGrid: {
    gap: 8,
  },
  payoutRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: "#333",
  },
  payoutSymbols: {
    flexDirection: "row",
    gap: 4,
  },
  payoutIcon: {
    width: 24,
    height: 24,
  },
  payoutMultiplier: {
    color: "#10B981",
    fontSize: 11,
    fontWeight: "bold",
    backgroundColor: "rgba(16, 185, 129, 0.1)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    textAlign: "center",
  },
  payoutInfo: {
    alignItems: "center",
    paddingVertical: 8,
  },
  payoutInfoText: {
    color: "#FF6B6B",
    fontSize: 12,
    fontWeight: "bold",
    textAlign: "center",
  },
  animationContainer: {
    position: "absolute",
    top: "50%",
    left: "50%",
    marginLeft: -80,
    marginTop: -60,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1000,
    backgroundColor: "rgba(0, 0, 0, 0.9)",
    padding: 16,
    borderRadius: 12,
    borderWidth: 3,
    width: 160,
    height: 120,
  },
  winAnimation: {
    borderColor: "#FFD700",
  },
  winText: {
    color: "#FFD700",
    fontSize: 16,
    fontWeight: "bold",
    marginTop: 6,
    textAlign: "center",
  },
  winTickets: {
    color: "#10B981",
    fontSize: 14,
    fontWeight: "bold",
    marginTop: 2,
  },
  // Estilos para el modal transparente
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
  // Estilos para el sistema de suerte aumentada
  luckBoostImageContainer: {
    position: "absolute",
    top: "30%",
    left: "10%",
    right: "10%",
    zIndex: 1001,
    alignItems: "center",
    justifyContent: "center",
  },
  luckBoostImageLarge: {
    width: width * 0.7,
    height: height * 0.5,
    maxWidth: 350,
    maxHeight: 300,
  },
  // Estilos para el bloqueo de navegación
  gameInProgressIndicator: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#DC2626",
    paddingVertical: 10,
    paddingHorizontal: 16,
    justifyContent: "center",
    borderBottomWidth: 2,
    borderBottomColor: "#B91C1C",
    gap: 8,
  },
  gameInProgressText: {
    color: "#FFF",
    fontSize: 13,
    fontWeight: "bold",
    textAlign: "center",
  },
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
    borderColor: '#FFD700',
    maxWidth: '80%',
  },
  tabBlockerText: {
    color: '#FFD700',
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