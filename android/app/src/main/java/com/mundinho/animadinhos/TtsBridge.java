package com.mundinho.animadinhos;

import android.content.Context;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.speech.tts.Voice;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;

/**
 * Expõe o motor de voz nativo do Android para o Mundinho.
 *
 * O WebView não tem `speechSynthesis`, então a ponte JavaScript chama estes
 * métodos. Só vozes em português são listadas, para combinar com o seletor da
 * área dos pais. Nenhum texto sai do aparelho por causa desta classe: quem
 * sintetiza é o motor de TTS instalado no celular.
 */
public class TtsBridge {
    private final WebView webView;
    private final Handler mainHandler = new Handler(Looper.getMainLooper());
    private final List<VoiceEntry> voices = new ArrayList<>();

    private TextToSpeech tts;
    private volatile boolean ready = false;
    private volatile boolean destroyed = false;
    private String enginePackage = "";

    private static final class VoiceEntry {
        final String id;
        final Voice voice;
        final String label;
        final String lang;
        final boolean network;
        final boolean defaultVoice;

        VoiceEntry(String id, Voice voice, String label, String lang, boolean network, boolean defaultVoice) {
            this.id = id;
            this.voice = voice;
            this.label = label;
            this.lang = lang;
            this.network = network;
            this.defaultVoice = defaultVoice;
        }
    }

    public TtsBridge(Context context, WebView webView) {
        this.webView = webView;
        Context appContext = context.getApplicationContext();
        tts = new TextToSpeech(appContext, status -> {
            if (destroyed) return;
            if (status != TextToSpeech.SUCCESS) return;
            ready = true;
            try {
                enginePackage = tts.getDefaultEngine();
            } catch (Exception ignored) {
                enginePackage = "";
            }
            try {
                tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                    @Override
                    public void onStart(String utteranceId) {
                        // O início é avisado pelo lado JavaScript.
                    }

                    @Override
                    public void onDone(String utteranceId) {
                        notifyFinished(utteranceId, false);
                    }

                    @Override
                    public void onError(String utteranceId) {
                        notifyFinished(utteranceId, true);
                    }

                    @Override
                    public void onStop(String utteranceId, boolean interrupted) {
                        notifyFinished(utteranceId, true);
                    }
                });
            } catch (Exception ignored) {
                /* alguns motores antigos não aceitam o listener */
            }
            try {
                tts.setLanguage(new Locale("pt", "BR"));
            } catch (Exception ignored) {
                /* a voz escolhida define o idioma depois */
            }
            loadVoices();
        });
    }

    private synchronized void loadVoices() {
        if (tts == null) return;
        List<VoiceEntry> next = new ArrayList<>();
        Set<String> seen = new HashSet<>();
        Voice current = null;
        try {
            current = tts.getVoice();
        } catch (Exception ignored) {
            /* sem voz padrão definida */
        }

        try {
            Set<Voice> available = tts.getVoices();
            if (available != null && !available.isEmpty()) {
                List<Voice> sorted = new ArrayList<>(available);
                sorted.sort(Comparator.comparing(Voice::getName));
                int googleIndex = 0;
                int phoneIndex = 0;
                for (Voice voice : sorted) {
                    Locale locale = voice.getLocale();
                    if (locale == null) continue;
                    String lang = locale.toLanguageTag();
                    if (lang == null || !lang.toLowerCase(Locale.ROOT).startsWith("pt")) continue;
                    String key = voice.getName() + "|" + lang;
                    if (!seen.add(key)) continue;

                    boolean network = voice.isNetworkConnectionRequired();
                    boolean google = enginePackage != null && enginePackage.toLowerCase(Locale.ROOT).contains("google");
                    String region = "BR".equalsIgnoreCase(locale.getCountry())
                            ? "Brasil"
                            : "PT".equalsIgnoreCase(locale.getCountry())
                                    ? "Portugal"
                                    : locale.getDisplayCountry(new Locale("pt", "BR"));
                    if (region == null || region.isEmpty()) region = "Português";

                    String label;
                    if (google) {
                        googleIndex += 1;
                        label = "Google (" + region + ") " + googleIndex;
                    } else {
                        phoneIndex += 1;
                        label = "Celular (" + region + ") " + phoneIndex;
                    }

                    boolean isDefault = current != null
                            && voice.getName().equals(current.getName())
                            && locale.equals(current.getLocale());
                    String id = "native:" + enginePackage + ":" + voice.getName();
                    next.add(new VoiceEntry(id, voice, label, lang, network, isDefault));
                }
            }
        } catch (Exception ignored) {
            /* sem lista de vozes: tenta a voz padrão do idioma */
        }

        if (next.isEmpty()) {
            addFallbackVoice(next, "pt", "BR", "Voz do celular (Brasil)");
            if (next.isEmpty()) addFallbackVoice(next, "pt", "PT", "Voz do celular (Portugal)");
        }

        voices.clear();
        voices.addAll(next);
    }

    private void addFallbackVoice(List<VoiceEntry> list, String language, String country, String label) {
        if (tts == null) return;
        try {
            Locale locale = new Locale(language, country);
            if (tts.isLanguageAvailable(locale) >= TextToSpeech.LANG_AVAILABLE) {
                String lang = locale.toLanguageTag();
                list.add(new VoiceEntry("native:" + lang, null, label, lang, false, true));
            }
        } catch (Exception ignored) {
            /* idioma indisponível */
        }
    }

    /** Lista de vozes em português, em JSON, para a ponte JavaScript. */
    @JavascriptInterface
    public String getVoices() {
        if (!ready) return "[]";
        List<VoiceEntry> snapshot;
        synchronized (this) {
            snapshot = new ArrayList<>(voices);
        }
        JSONArray array = new JSONArray();
        for (VoiceEntry entry : snapshot) {
            try {
                JSONObject item = new JSONObject();
                item.put("name", entry.label);
                item.put("lang", entry.lang);
                item.put("localService", !entry.network);
                item.put("voiceURI", entry.id);
                item.put("default", entry.defaultVoice);
                array.put(item);
            } catch (Exception ignored) {
                /* pula a voz com dados incompletos */
            }
        }
        return array.toString();
    }

    @JavascriptInterface
    public void speak(
            String utteranceId,
            String text,
            String lang,
            double rate,
            double pitch,
            String voiceURI,
            double volume) {
        if (utteranceId == null) return;
        if (!ready || tts == null || text == null || text.isEmpty()) {
            notifyFinished(utteranceId, true);
            return;
        }
        final float speechRate = clamp((float) rate, 0.4f, 2.0f);
        final float speechPitch = clamp((float) pitch, 0.4f, 2.0f);
        final float speechVolume = clamp((float) volume, 0.0f, 1.0f);
        mainHandler.post(() -> {
            if (destroyed || tts == null) {
                notifyFinished(utteranceId, true);
                return;
            }
            try {
                Locale locale = parseLocale(lang);
                if (locale != null) tts.setLanguage(locale);
                Voice voice = findVoice(voiceURI);
                if (voice != null) tts.setVoice(voice);
                tts.setSpeechRate(speechRate);
                tts.setPitch(speechPitch);
                Bundle params = new Bundle();
                params.putFloat(TextToSpeech.Engine.KEY_PARAM_VOLUME, speechVolume);
                int result = tts.speak(text, TextToSpeech.QUEUE_FLUSH, params, utteranceId);
                if (result == TextToSpeech.ERROR) notifyFinished(utteranceId, true);
            } catch (Exception ignored) {
                notifyFinished(utteranceId, true);
            }
        });
    }

    private synchronized Voice findVoice(String voiceURI) {
        if (voiceURI == null || voiceURI.isEmpty()) return null;
        for (VoiceEntry entry : voices) {
            if (entry.id.equals(voiceURI)) return entry.voice;
        }
        return null;
    }

    @JavascriptInterface
    public void cancel() {
        if (tts == null) return;
        try {
            tts.stop();
        } catch (Exception ignored) {
            /* ignora */
        }
    }

    @JavascriptInterface
    public void pause() {
        // O TTS do Android não tem pausa retomável; o app não usa esta ação.
    }

    @JavascriptInterface
    public void resume() {
        // Complemento de `pause`, mantido para a interface da Web Speech API.
    }

    private void notifyFinished(String utteranceId, boolean failed) {
        if (utteranceId == null) return;
        mainHandler.post(() -> {
            WebView view = webView;
            if (destroyed || view == null) return;
            String script = "window.__mundinhoSpeechFinish && window.__mundinhoSpeechFinish("
                    + JSONObject.quote(utteranceId)
                    + ","
                    + (failed ? "true" : "false")
                    + ")";
            try {
                view.evaluateJavascript(script, null);
            } catch (Exception ignored) {
                /* a página já foi fechada */
            }
        });
    }

    private static Locale parseLocale(String lang) {
        if (lang == null || lang.isEmpty()) return null;
        try {
            return Locale.forLanguageTag(lang.replace('_', '-'));
        } catch (Exception ignored) {
            return null;
        }
    }

    private static float clamp(float value, float min, float max) {
        return Math.max(min, Math.min(max, value));
    }

    /** Chamado antes de a WebView ser destruída. */
    public void shutdown() {
        destroyed = true;
        ready = false;
        if (tts != null) {
            try {
                tts.stop();
            } catch (Exception ignored) {
                /* ignora */
            }
            try {
                tts.shutdown();
            } catch (Exception ignored) {
                /* ignora */
            }
            tts = null;
        }
        synchronized (this) {
            voices.clear();
        }
    }
}
