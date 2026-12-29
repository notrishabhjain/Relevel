package com.aifromzero.app;

import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpHandler;
import com.sun.net.httpserver.HttpServer;

import java.io.File;
import java.io.IOException;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.net.URI;
import java.nio.charset.Charset;
import java.nio.file.Files;
import java.util.concurrent.Executors;

/**
 * The app's file server, on a normal computer: answers every address with
 * the same rules as AssetServer (Paths.java), from the folder the APK packs
 * (build/android/assets). tools/apk-test.mjs opens it in a browser that
 * claims to be the app, with the internet cut off, to check that every
 * module works from the files inside the app alone.
 *
 *   java -cp <classes> com.aifromzero.app.SimServer <assets dir> <port> <token>
 */
public final class SimServer {
    public static void main(String[] args) throws IOException {
        final File root = new File(args[0]);
        final int port = Integer.parseInt(args[1]);
        final String token = args.length > 2 ? args[2] : "test-token";
        final Charset utf8 = Charset.forName("UTF-8");
        HttpServer s = HttpServer.create(new InetSocketAddress("127.0.0.1", port), 64);
        s.createContext("/", new HttpHandler() {
            @Override
            public void handle(HttpExchange x) throws IOException {
                URI u = x.getRequestURI();
                String host = Paths.HOST;
                String path = u.getPath();
                /* the browser sends the CDN's address as a path on this server: /__cdn/cdn.jsdelivr.net/pyodide/... */
                if (path.startsWith("/__cdn/")) {
                    String rest = path.substring(7);
                    int i = rest.indexOf('/');
                    host = rest.substring(0, i);
                    path = rest.substring(i);
                }
                String[] files = Paths.candidates(host, path);
                byte[] body = null;
                String mime = "text/plain";
                int code = 404;
                if (files != null && files.length == 1 && Paths.API.equals(files[0])) {
                    body = "{\"ok\":false,\"app\":true}".getBytes(utf8);
                    mime = "application/json";
                } else if (files != null) {
                    for (String f : files) {
                        File file = new File(root, f);
                        if (!file.isFile()) continue;
                        mime = Paths.mime(f);
                        body = Files.readAllBytes(file.toPath());
                        if (mime.equals("text/html")) body = Paths.withToken(new String(body, utf8), token, 1f).getBytes(utf8);
                        code = 200;
                        break;
                    }
                }
                if (body == null) body = "Not found".getBytes(utf8);
                String enc = Paths.encoding(mime);
                x.getResponseHeaders().set("Content-Type", mime + (enc == null ? "" : "; charset=" + enc));
                x.getResponseHeaders().set("Access-Control-Allow-Origin", "*");
                x.getResponseHeaders().set("Cache-Control", "no-cache");
                x.sendResponseHeaders(code, body.length);
                OutputStream o = x.getResponseBody();
                o.write(body);
                o.close();
            }
        });
        /* Several requests at once, as on a phone, where the WebView asks
           shouldInterceptRequest from more than one thread. With the default
           single thread, one large file the browser stopped reading (Python's
           10 MB wasm, a wheel) held up every request behind it. */
        s.setExecutor(Executors.newFixedThreadPool(8));
        s.start();
        System.out.println("sim: serving " + root + " on http://127.0.0.1:" + port);
    }
}
