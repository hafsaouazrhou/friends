import { StyleSheet, Dimensions } from "react-native";

const { width } = Dimensions.get("window");

export default StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "space-around",
    paddingVertical: 50,
  },
  title: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#0284c7", // Sky-700
    textAlign: "center",
  },
  imageCard: {
    width: width * 0.75,
    height: width * 0.75,
    backgroundColor: "#f0f9ff",
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
    // Standard shadow
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  image: {
    width: "80%",
    height: "80%",
  },
  subtitle: {
    fontSize: 18,
    color: "#475569",
    textAlign: "center",
    paddingHorizontal: 30,
    lineHeight: 26,
  },
  button: {
    backgroundColor: "#38bdf8", // Sky-400
    paddingVertical: 18,
    borderRadius: 20,
    width: "85%",
    alignItems: "center",
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "bold",
  },
});