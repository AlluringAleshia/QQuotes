import { useEffect, useState } from "react";
import { 
  RefreshControl, 
  ScrollView, 
  StyleSheet, 
  Text, 
  TouchableOpacity, 
  View, 
  ImageBackground 
} from "react-native";
import { Dropdown } from "react-native-element-dropdown";
import OceanImage from "../../assets/images/ocean.jpg";

interface Quote {
  q: string; // quote
  a: string; // author
}

const MOOD_OPTIONS = [
  { label: "Inspiration", value: "Inspiration" },
  { label: "Drive", value: "Inspiration" },
  { label: "Calm", value: "Wisdom" },
  { label: "Wisdom", value: "Wisdom" },
  { label: "Success", value: "Success" },
  { label: "Motivation", value: "Success" },
];

export default function QuotesScreen() {
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [appPhase, setAppPhase] = useState(0);
  const [selectedGenre, setSelectedGenre] = useState("");
  const [currentIndex, setCurrentIndex] = useState(0);

  // Splash Screen Transition
  useEffect(() => {
    if (appPhase === 0) {
      const timer = setTimeout(() => {
        setAppPhase(1);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [appPhase]);

  // Data fetch controller
  useEffect(() => {
    if (appPhase === 2) {
      fetchQuotes();
    }
  }, [appPhase]);

  async function fetchQuotes() {
    try {
      const response = await fetch("https://zenquotes.io/api/quotes");
      const data = await response.json();

      if (selectedGenre === "Success") {
        const filtered = data.filter((item: Quote) =>
          /\b(success|win|work|focus|goal|fail|action|great|done|discipline|excel)\b/i.test(item.q)
        );
        setQuotes(filtered.length > 0 ? filtered : data);
      } else if (selectedGenre === "Wisdom") {
        const filtered = data.filter((item: Quote) =>
          /\b(wisdom|mind|silence|understanding|life|know|truth|nature|peace|time|change)\b/i.test(item.q)
        );
        setQuotes(filtered.length > 0 ? filtered : data);
      } else if (selectedGenre === "Inspiration") {
        const filtered = data.filter((item: Quote) =>
          /\b(inspire|inspiration|spark|drive|motivate|heart|soul|dream|grow|build|climb)\b/i.test(item.q)
        );
        setQuotes(filtered.length > 0 ? filtered : data);
      } else {
        setQuotes(data);
      }
      setCurrentIndex(0);
    } catch (e) {
      console.log("Network Error:", e);
    } finally {
      setRefreshing(false);
    }
  }

  const onRefresh = () => {
    setRefreshing(true);
    fetchQuotes();
  };

  const handleAnswerSelection = (genre: string) => {
    setSelectedGenre(genre);
    setAppPhase(2);
  };

  const handleNextQuote = () => {
    if (currentIndex < quotes.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      setCurrentIndex(0);
    }
  };

  const handleReset = () => {
    setQuotes([]);
    setCurrentIndex(0);
    setSelectedGenre("");
    setAppPhase(0);
  };

  return (
    // Wrap in the ImageBackground
    <ImageBackground 
      source={OceanImage} 
      style={styles.backgroundImage}
      resizeMode="cover"
    >
      {/*  Wrap in dark tint overlay  */}
      <View style={styles.appOverlay}>
        <View style={styles.screenWrapper}>
          {appPhase > 0 && (
            <View style={styles.persistentHeader}>
              <Text style={styles.navLogo}>Quick Quotes</Text>
              <TouchableOpacity style={styles.backButton} onPress={handleReset}>
                <Text style={styles.backButtonText}>back</Text>
              </TouchableOpacity>
            </View>
          )}

          {appPhase === 0 && (
            <View style={styles.centerContainer}>
              <Text style={styles.welcomeTitle}>Quick Quotes</Text>
              <Text style={styles.welcomeSubtitle}>Free Your Mind. Woosah Here.</Text>
            </View>
          )}

          {appPhase === 1 && (
            <View style={styles.menuContainer}>
              <Text style={styles.questionText}>What's Your Mood?</Text>

              <Dropdown
                style={styles.dropdown}
                containerStyle={styles.dropdownContainer}
                placeholderStyle={styles.dropdownPlaceholder}
                selectedTextStyle={styles.dropdownSelectedText}
                itemTextStyle={styles.dropdownItemText}
                data={MOOD_OPTIONS}
                labelField="label"
                valueField="value"
                placeholder="Select a Mood..."
                value={selectedGenre}
                onChange={(item) => handleAnswerSelection(item.value)}
              />
            </View>
          )}

          {appPhase === 2 && (
            <View style={styles.focusContainer}>
              <ScrollView
                contentContainerStyle={styles.centerCardScroll}
                refreshControl={
                  <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#e6e8c9" />
                }
              >
                {quotes.length > 0 ? (
                  <View style={styles.focusedCard}>
                    <Text style={styles.quoteText}>{`"${quotes[currentIndex]?.q}"`}</Text>
                    <Text style={styles.authorText}>- {quotes[currentIndex]?.a}</Text>
                  </View>
                ) : (
                  <Text style={styles.loadingText}>Hope You Packed Your Patience...</Text>
                )}
              </ScrollView>
            </View> 
          )}
        </View>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  backgroundImage: {
    flex: 1,
    width: "100%",
    height: "100%",
  },
  appOverlay: {
    flex: 1,
    backgroundColor: "rgba(57, 20, 55, 0.75)", 
  },
  screenWrapper: {
    flex: 1,
    paddingTop: 60,
  },
  persistentHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(230, 232, 201, 0.15)",
  },
  navLogo: {
    fontSize: 20,
    fontWeight: "800",
    color: "#e6e8c9",
    letterSpacing: 0.5,
  },
  centerContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 30,
  },
  menuContainer: {
    flex: 1,
    paddingTop: 40,
    paddingHorizontal: 24,
  },
  focusContainer: {
    flex: 1,
    paddingHorizontal: 24,
  },
  welcomeTitle: {
    fontSize: 36,
    fontWeight: "bold",
    textAlign: "center",
    color: "#e6e8c9",
    marginBottom: 12,
  },
  welcomeSubtitle: {
    fontSize: 16,
    textAlign: "center",
    color: "#efab23",
    fontStyle: "italic",
  },
  questionText: {
    fontSize: 22,
    fontWeight: "700",
    color: "#e6e8c9",
    marginBottom: 20,
  },
  dropdown: {
    backgroundColor: "#e6e8c9",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(230, 232, 201, 0.2)",
    paddingHorizontal: 16,
    height: 54,
    marginTop: 10,
  },
  dropdownContainer: {
    borderRadius: 12,
    backgroundColor: "#e6e8c9",
  },
  dropdownPlaceholder: {
    fontSize: 16,
    color: "#888",
  },
  dropdownSelectedText: {
    fontSize: 16,
    color: "#391437",
    fontWeight: "600",
  },
  dropdownItemText: {
    fontSize: 16,
    color: "#391437",
  },
  focusGenreTag: {
    fontSize: 14,
    fontWeight: "700",
    color: "#e6e8c9",
    textTransform: "uppercase",
    letterSpacing: 1.5,
    marginTop: 20,
    textAlign: "center",
  },
  centerCardScroll: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingBottom: 60,
  },
  focusedCard: {
    backgroundColor: "#e6e8c9",
    borderRadius: 16,
    padding: 28,
    width: "100%",
    shadowColor: "#e6e8c9",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 6,
    marginBottom: 30,
  },
  quoteText: {
    fontSize: 20,
    fontWeight: "bold",
    fontStyle: "italic",
    marginBottom: 14,
    color: "#391437",
    lineHeight: 28,
  },
  authorText: {
    fontSize: 15,
    fontWeight: "bold",
    textAlign: "right",
    color: "#391437",
  },
  backButton: {
    paddingVertical: 6,
    paddingHorizontal: 16,
    backgroundColor: "#e6e8c9",
    borderRadius: 20,
  },
  backButtonText: {
    fontSize: 13,
    fontWeight: "bold",
    color: "#391437",
  },
  loadingText: {
    color: "#e6e8c9",
    fontSize: 16,
    fontStyle: "italic",
  },
});