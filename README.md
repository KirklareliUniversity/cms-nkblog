# 📓 NK Blog

NK Blog, düşüncelerinizi kaydedebileceğiniz, ister "Herkese Açık" bir blog yazısı olarak paylaşabileceğiniz, isterseniz de sadece kendinizin göreceği "Özel" bir günlük olarak kullanabileceğiniz modern ve minimalist bir web uygulamasıdır.

## ✨ Özellikler

*   **Premium Arayüz:** Modern, gölgeli kart tasarımları ve akıcı geçişler.
*   **İkili Akış Yapısı:**
    *   **Keşfet (Global):** Tüm kullanıcıların herkese açık paylaşımlarını içerir.
    *   **Günlüğüm:** Sadece giriş yapan kullanıcının görebileceği özel notları listeler.
*   **JSON Veritabanı:** Harici bir veritabanı kurulumuna ihtiyaç duymaz, tüm veriler `posts.json` dosyasında saklanır.
*   **Kolay Kullanım:** Tek tıkla çalıştırılabilir (`start.bat`).

## 🚀 Kurulum ve Çalıştırma

Bu projeyi çalıştırmak için bilgisayarınızda **Node.js** kurulu olmalıdır. 

### Kolay Başlatma (Önerilen)
Proje klasörü içerisindeki **`start.bat`** dosyasına çift tıklayın. Sunucu otomatik olarak açılacak ve sizi yönlendirecektir.

### Manuel Başlatma
Terminal veya komut satırında proje klasörüne gelip şu komutu çalıştırın:
```bash
node server.js
```
Ardından tarayıcınızda `http://localhost:3000` adresine gidin.

## 👤 Deneme Hesapları

Uygulamayı test etmek için aşağıdaki hazır kullanıcıları kullanabilirsiniz:

| Kullanıcı Adı | Şifre | Rol |
| :--- | :--- | :--- |
| **gokhan** | 1234 | Admin / Kullanıcı |
| **ahmet** | 1234 | Kullanıcı |

## 📂 Proje Yapısı

*   `server.js`: Arka uç sunucusu (Node.js). Dosya okuma/yazma işlemlerini yönetir.
*   `script.js`: Ön yüz mantığı. Oturum yönetimi, modallar ve veri çekme işlemleri.
*   `style.css`: Tüm tasarımsal detaylar.
*   `posts.json`: Gönderilerin saklandığı veritabanı dosyası.
*   `index.html`: Ana sayfa iskeleti.

**KÜRŞAT EREN UĞANTAŞ**
**ZEYNEP NUR DİLMAN**
---
*Geliştirici Notu: Veriler yerel dosya sisteminde tutulduğu için sunucunun (server.js) arka planda açık olması gerekmektedir.*
