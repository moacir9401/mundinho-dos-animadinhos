# A Activity é criada pelo Android a partir do manifesto.
-keep class com.mundinho.animadinhos.MainActivity { *; }

# Os métodos chamados pelo JavaScript precisam manter nome e anotação.
-keepclassmembers class com.mundinho.animadinhos.TtsBridge {
    @android.webkit.JavascriptInterface <methods>;
}
-keepattributes *Annotation*

# O motor de voz é do sistema; nada da biblioteca padrão precisa ser mantido.
-dontwarn org.jetbrains.annotations.**
