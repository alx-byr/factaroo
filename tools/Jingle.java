import javax.sound.sampled.AudioFileFormat;
import javax.sound.sampled.AudioFormat;
import javax.sound.sampled.AudioInputStream;
import javax.sound.sampled.AudioSystem;
import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.IOException;
import java.util.ArrayList;
import java.util.List;

public class Jingle {

    static final int SAMPLE_RATE = 44100;

    public static void main(String[] args) throws IOException {
        List<double[]> parts = new ArrayList<>();

        parts.add(hop(440, 880, 0.18));
        parts.add(silence(0.07));
        parts.add(hop(493.88, 987.77, 0.18));
        parts.add(silence(0.08));
        parts.add(tone(523.25, 0.16, 0.45, 8));
        parts.add(tone(659.25, 0.16, 0.45, 8));
        parts.add(tone(783.99, 0.6, 0.5, 5));

        double[] signal = concat(parts);
        normalize(signal, 0.8);

        String out = args.length > 0 ? args[0] : "assets/audio/factaroo-jingle.wav";
        writeWav(signal, new File(out));
        System.out.printf("Gespeichert: %s (%.2f s)%n", out, signal.length / (double) SAMPLE_RATE);
    }

    static double[] tone(double freq, double dur, double vol, double decay) {
        int n = (int) (SAMPLE_RATE * dur);
        double[] s = new double[n];
        for (int i = 0; i < n; i++) {
            double t = (double) i / SAMPLE_RATE;
            double envelope = Math.min(1, t * 80) * Math.exp(-decay * t);
            double wave = Math.sin(2 * Math.PI * freq * t)
                    + 0.15 * Math.sin(2 * Math.PI * 2 * freq * t)
                    + 0.05 * Math.sin(2 * Math.PI * 3 * freq * t);
            s[i] = vol * envelope * wave;
        }
        return s;
    }

    static double[] hop(double f0, double f1, double dur) {
        int n = (int) (SAMPLE_RATE * dur);
        double[] s = new double[n];
        double phase = 0;
        for (int i = 0; i < n; i++) {
            double t = (double) i / SAMPLE_RATE;
            double freq = f0 + (f1 - f0) * i / n;
            phase += 2 * Math.PI * freq / SAMPLE_RATE;
            double envelope = Math.sin(Math.PI * t / dur);
            s[i] = 0.35 * envelope * (Math.sin(phase)
                    + 0.2 * Math.sin(2 * phase)
                    + 0.03 * Math.sin(3 * phase));
        }
        return s;
    }

    static double[] silence(double dur) {
        return new double[(int) (SAMPLE_RATE * dur)];
    }

    static double[] concat(List<double[]> parts) {
        int total = parts.stream().mapToInt(p -> p.length).sum();
        double[] out = new double[total];
        int pos = 0;
        for (double[] p : parts) {
            System.arraycopy(p, 0, out, pos, p.length);
            pos += p.length;
        }
        return out;
    }

    static void normalize(double[] s, double peak) {
        double max = 0;
        for (double v : s) max = Math.max(max, Math.abs(v));
        if (max == 0) return;
        for (int i = 0; i < s.length; i++) s[i] = s[i] / max * peak;
    }

    static void writeWav(double[] s, File file) throws IOException {
        byte[] bytes = new byte[s.length * 2];
        for (int i = 0; i < s.length; i++) {
            short v = (short) Math.round(s[i] * Short.MAX_VALUE);
            bytes[2 * i] = (byte) (v & 0xff);
            bytes[2 * i + 1] = (byte) ((v >> 8) & 0xff);
        }
        AudioFormat format = new AudioFormat(SAMPLE_RATE, 16, 1, true, false);
        try (AudioInputStream stream = new AudioInputStream(new ByteArrayInputStream(bytes), format, s.length)) {
            file.getParentFile().mkdirs();
            AudioSystem.write(stream, AudioFileFormat.Type.WAVE, file);
        }
    }
}
