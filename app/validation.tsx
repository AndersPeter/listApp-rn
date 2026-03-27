import { zodResolver } from "@hookform/resolvers/zod";
import { useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import type { TextInput as TextInputType } from "react-native";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { z } from "zod";

const schema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  age: z.coerce
    .number({ invalid_type_error: "Age must be a number" })
    .min(18, "Must be 18 or older")
    .max(99, "Must be under 100"),
  website: z
    .string()
    .transform((val) => {
      if (val && !val.match(/^https?:\/\//)) return `https://${val}`;
      return val;
    })
    .pipe(z.string().url("Must be a valid URL").or(z.literal(""))),
});

type FormValues = z.infer<typeof schema>;

export default function ValidationScreen() {
  const [submitted, setSubmitted] = useState(false);
  const emailRef = useRef<TextInputType>(null);
  const passwordRef = useRef<TextInputType>(null);
  const ageRef = useRef<TextInputType>(null);
  const websiteRef = useRef<TextInputType>(null);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      age: undefined,
      website: "",
    },
  });

  function onSubmit(data: FormValues) {
    setSubmitted(true);
    Alert.alert(
      "Success!",
      `Registered:\n\nName: ${data.name}\nEmail: ${data.email}\nAge: ${data.age}${data.website ? `\nWebsite: ${data.website}` : ""}`,
      [{ text: "OK", onPress: () => { reset(); setSubmitted(false); } }]
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={["bottom"]}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.heading}>Register</Text>
          <Text style={styles.subheading}>Fill in the form below</Text>

          <View style={styles.card}>
            <Field label="Full Name" required>
              <Controller
                control={control}
                name="name"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput
                    style={[styles.input, errors.name && styles.inputError]}
                    placeholder="John Doe"
                    onBlur={onBlur}
                    onChangeText={onChange}
                    value={value}
                    autoCapitalize="words"
                    returnKeyType="next"
                    onSubmitEditing={() => emailRef.current?.focus()}
                    blurOnSubmit={false}
                  />
                )}
              />
              {errors.name && <Text style={styles.error}>{errors.name.message}</Text>}
            </Field>

            <Field label="Email" required>
              <Controller
                control={control}
                name="email"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput
                    ref={emailRef}
                    style={[styles.input, errors.email && styles.inputError]}
                    placeholder="john@example.com"
                    onBlur={onBlur}
                    onChangeText={onChange}
                    value={value}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    returnKeyType="next"
                    onSubmitEditing={() => passwordRef.current?.focus()}
                    blurOnSubmit={false}
                  />
                )}
              />
              {errors.email && <Text style={styles.error}>{errors.email.message}</Text>}
            </Field>

            <Field label="Password" required>
              <Controller
                control={control}
                name="password"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput
                    ref={passwordRef}
                    style={[styles.input, errors.password && styles.inputError]}
                    placeholder="Min 8 characters"
                    onBlur={onBlur}
                    onChangeText={onChange}
                    value={value}
                    secureTextEntry
                    returnKeyType="next"
                    onSubmitEditing={() => ageRef.current?.focus()}
                    blurOnSubmit={false}
                  />
                )}
              />
              {errors.password && <Text style={styles.error}>{errors.password.message}</Text>}
            </Field>

            <Field label="Age" required>
              <Controller
                control={control}
                name="age"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput
                    ref={ageRef}
                    style={[styles.input, errors.age && styles.inputError]}
                    placeholder="18"
                    onBlur={onBlur}
                    onChangeText={onChange}
                    value={value?.toString() ?? ""}
                    keyboardType="number-pad"
                    returnKeyType="next"
                    onSubmitEditing={() => websiteRef.current?.focus()}
                    blurOnSubmit={false}
                  />
                )}
              />
              {errors.age && <Text style={styles.error}>{errors.age.message}</Text>}
            </Field>

            <Field label="Website" optional>
              <Controller
                control={control}
                name="website"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput
                    ref={websiteRef}
                    style={[styles.input, errors.website && styles.inputError]}
                    placeholder="https://example.com"
                    onBlur={onBlur}
                    onChangeText={onChange}
                    value={value}
                    keyboardType="url"
                    autoCapitalize="none"
                    returnKeyType="done"
                  />
                )}
              />
              {errors.website && <Text style={styles.error}>{errors.website.message}</Text>}
            </Field>
          </View>

          <Pressable
            style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
            onPress={handleSubmit(onSubmit)}
          >
            <Text style={styles.buttonText}>Submit</Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function Field({
  label,
  required,
  optional,
  children,
}: {
  label: string;
  required?: boolean;
  optional?: boolean;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.field}>
      <View style={styles.labelRow}>
        <Text style={styles.label}>{label}</Text>
        {required && <Text style={styles.required}> *</Text>}
        {optional && <Text style={styles.optional}> (optional)</Text>}
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#f2f2f2",
  },
  container: {
    padding: 16,
    paddingBottom: 40,
  },
  heading: {
    fontSize: 26,
    fontWeight: "700",
    color: "#1a1a1a",
    marginBottom: 4,
  },
  subheading: {
    fontSize: 14,
    color: "#888",
    marginBottom: 20,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
    marginBottom: 20,
  },
  field: {
    marginBottom: 16,
  },
  labelRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1a1a1a",
  },
  required: {
    fontSize: 14,
    color: "#ff3b30",
    fontWeight: "600",
  },
  optional: {
    fontSize: 12,
    color: "#888",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: "#1a1a1a",
    backgroundColor: "#fafafa",
  },
  inputError: {
    borderColor: "#ff3b30",
    backgroundColor: "#fff5f5",
  },
  error: {
    marginTop: 4,
    fontSize: 12,
    color: "#ff3b30",
  },
  button: {
    backgroundColor: "#007AFF",
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: "center",
  },
  buttonPressed: {
    opacity: 0.8,
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
