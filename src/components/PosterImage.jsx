import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import { Image, Text, View } from "react-native";
import { COLORS } from "../constants/colors";

const MAX_POSTER_HEIGHT = 460;
const FALLBACK_HEIGHT = 280;

export function PosterImage({ uri }) {
  const [containerWidth, setContainerWidth] = useState(0);
  const [ratio, setRatio] = useState(null);
  const [failed, setFailed] = useState(false);
  failed ? console.log("Failed to load image:", uri) : null;

  useEffect(() => {
    if (!uri) return;
    let cancelled = false;
    Image.getSize(
      uri,
      (w, h) => {
        if (!cancelled && w && h) setRatio(w / h);
      },
      (error) => {
        console.log("Failed to get image size:", error);
        if (!cancelled) setFailed(true);
      },
    );
    return () => {
      cancelled = true;
    };
  }, [uri]);

  let displayHeight = FALLBACK_HEIGHT;
  let resizeMode = "cover";

  if (ratio && containerWidth) {
    const naturalHeight = containerWidth / ratio;
    if (naturalHeight > MAX_POSTER_HEIGHT) {
      displayHeight = MAX_POSTER_HEIGHT;
      resizeMode = "contain";
    } else {
      displayHeight = naturalHeight;
      resizeMode = "cover";
    }
  }

  return (
    <View
      style={[styles.posterWrap, { height: displayHeight }]}
      onLayout={(e) => setContainerWidth(e.nativeEvent.layout.width)}
    >
      {uri && !failed ? (
        <Image
          source={{ uri }}
          style={styles.posterImage}
          resizeMode={resizeMode}
          onError={(e) => console.log("Image load error:", e.nativeEvent.error)}
        />
      ) : (
        <View style={styles.posterPlaceholder}>
          <Ionicons name="image-outline" size={26} color={COLORS.muted} />
          <Text style={styles.placeholderText}>No poster</Text>
        </View>
      )}
    </View>
  );
}

const styles = {
  posterWrap: {
    width: "100%",
    backgroundColor: COLORS.inputBackground,
  },
  posterImage: {
    width: "100%",
    height: "100%",
  },
  posterPlaceholder: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  placeholderText: {
    color: COLORS.muted,
    fontSize: 12,
  },
};
