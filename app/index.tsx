import axios from "axios";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type Note = {
  id: string;
  text: string;
  createdAt: Date;
};

export default function NotesScreen() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [input, setInput] = useState("");
  const inputRef = useRef<TextInput>(null);
  const [users, setUsers] = useState<{ id: number; username: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [quote, setQuote] = useState<{
    quote: string;
    character: string;
    show: string;
  } | null>(null);
  const [quoteLoading, setQuoteLoading] = useState(false);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await fetch(
          "https://jsonplaceholder.typicode.com/users",
        );

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        setUsers(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err));
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  if (loading) return <ActivityIndicator />;
  if (error) return <Text>Error: {error} </Text>;

  function addNote() {
    const text = input.trim();
    if (!text) return;
    setNotes((prev) => [
      { id: Date.now().toString(), text, createdAt: new Date() },
      ...prev,
    ]);
    setInput("");
    inputRef.current?.focus();
  }

  function deleteNote(id: string) {
    setNotes((prev) => prev.filter((n) => n.id !== id));
  }

  async function fetchQuote() {
    setQuoteLoading(true);
    try {
      const response = await axios.get(
        "https://yurippe.vercel.app/api/quotes",
        {
          params: {
            random: 1,
          },
        },
      );
      console.log(response.data);
      setQuote(response.data[0]);
    } catch (err) {
      console.log(err);
    } finally {
      setQuoteLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <FlatList
          data={users}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <View>
              <Text>{item.username}</Text>
            </View>
          )}
        />
        <FlatList
          data={notes}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          ListHeaderComponent={<Text style={styles.title}>Notes</Text>}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyText}>No notes yet.</Text>
              <Text style={styles.emptySubtext}>Add one below.</Text>
            </View>
          }
          renderItem={({ item }) => (
            <View style={styles.noteRow}>
              <Text style={styles.noteText}>{item.text}</Text>
              <Pressable
                onPress={() => deleteNote(item.id)}
                style={({ pressed }) => [
                  styles.deleteBtn,
                  pressed && styles.deleteBtnPressed,
                ]}
                hitSlop={8}
              >
                <Text style={styles.deleteBtnText}>✕</Text>
              </Pressable>
            </View>
          )}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
        />
        {quoteLoading && <ActivityIndicator />}
        {quote && !quoteLoading && (
          <View style={styles.quoteBox}>
            <Text style={styles.quoteText}> {quote.quote} </Text>
            <Text style={styles.quoteAuthor}>
              {" "}
              {quote.character} ({quote.show})
            </Text>
          </View>
        )}
        <Pressable
          onPress={fetchQuote}
          style={({ pressed }) => [
            styles.addBtn,
            pressed && styles.addBtnPressed,
          ]}
        >
          <Text style={styles.addBtnText}>Anime Quote!</Text>
        </Pressable>
        <View style={styles.inputRow}>
          <TextInput
            ref={inputRef}
            style={styles.input}
            placeholder="New note…"
            placeholderTextColor="#999"
            value={input}
            onChangeText={setInput}
            onSubmitEditing={addNote}
            returnKeyType="done"
            submitBehavior="submit"
          />
          <Pressable
            onPress={addNote}
            style={({ pressed }) => [
              styles.addBtn,
              !input.trim() && styles.addBtnDisabled,
              pressed && styles.addBtnPressed,
            ]}
            disabled={!input.trim()}
          >
            <Text style={styles.addBtnText}>Add</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f9f9f9",
  },
  flex: {
    flex: 1,
  },
  title: {
    fontSize: 34,
    fontWeight: "700",
    color: "#1a1a1a",
    marginBottom: 16,
  },
  list: {
    padding: 16,
    flexGrow: 1,
  },
  noteRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  noteText: {
    flex: 1,
    fontSize: 16,
    color: "#1a1a1a",
  },
  deleteBtn: {
    marginLeft: 12,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#f0f0f0",
    alignItems: "center",
    justifyContent: "center",
  },
  deleteBtnPressed: {
    backgroundColor: "#fddede",
  },
  deleteBtnText: {
    fontSize: 12,
    color: "#888",
    fontWeight: "600",
  },
  separator: {
    height: 10,
  },
  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyText: {
    fontSize: 20,
    fontWeight: "600",
    color: "#555",
  },
  emptySubtext: {
    fontSize: 14,
    color: "#aaa",
    marginTop: 4,
  },
  inputRow: {
    flexDirection: "row",
    padding: 12,
    gap: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "#ddd",
    backgroundColor: "#fff",
  },
  input: {
    flex: 1,
    height: 44,
    backgroundColor: "#f2f2f2",
    borderRadius: 10,
    paddingHorizontal: 14,
    fontSize: 16,
    color: "#1a1a1a",
  },
  addBtn: {
    height: 44,
    paddingHorizontal: 18,
    backgroundColor: "#007AFF",
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  addBtnDisabled: {
    backgroundColor: "#b0cfff",
  },
  addBtnPressed: {
    opacity: 0.8,
  },
  addBtnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  quoteBox: {
    padding: 16,
    margin: 16,
    backgroundColor: "#fff",
    borderRadius: 10,
  },
  quoteText: {
    fontSize: 18,
    fontStyle: "italic",
    color: "#1a1a1a",
  },
  quoteAuthor: {
    fontSize: 14,
    color: "#666",
    marginTop: 8,
  },
});
