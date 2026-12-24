# Tốc độ tải trang: đo đạc và đề xuất

Ngày đo: 24/12/2026. Sáu việc ở nhóm "nên làm ngay" đã làm trên nhánh `claude/page-speed-fdeeef`, chưa đăng lên site.

## Tóm tắt

- Site đang nhanh. Trên máy tính, cả mười trang đạt 99–100 điểm. Trên điện thoại, điểm từ 91 đến 100.
- Người xem thấy chậm rõ nhất ở **hình đầu tiên trên điện thoại**: trang chủ 3,3 giây, Messtar 3,2 giây, Bong Vespera và Video 2,8 giây.
- Hai trang nặng là trang chủ (7 MB) và Aru Otoko (7 MB trên điện thoại, 9 MB trên máy tính). Phần lớn là video và chuỗi hình chạy theo cuộn, tải về trước khi người xem cần tới.
- Nhóm "nên làm ngay" có 6 việc, giữ nguyên bố cục, hình ảnh và chuyển động.

## Đã làm

Quy tắc chung: màn hình đầu trước, phần sắp cuộn tới sau, video và chuỗi hình cuối cùng.

- **Trang chủ:** ảnh bìa được tải trước. Video chờ trang tải xong.
- **Aru Otoko:** trang tải xong mới tải 1/8 số hình của cảnh đi bộ. Phần còn lại tải khi người xem bắt đầu cuộn. Hình nào chưa về thì dùng hình gần nhất, nên cảnh vẫn chạy.
- **Messtar:** vòng thiên văn được ưu tiên.
- **Hình:** chỉ thu nhỏ các hình lớn hơn chỗ hiển thị ở trang chủ và ảnh bìa trang Video, vẫn đủ nét cho màn hình nét cao. Tranh của Messtar, Bong Vespera và Aru Otoko giữ nguyên file gốc, vì nén thêm chỉ bớt được ít mà có thể làm kém chất lượng.
- **Phông:** 6 phông biển hiệu còn 20 KB thay vì 248 KB. Đổi chữ trên biển thì sửa và chạy `scripts/sign-fonts.py`. Bong Vespera dùng một file thay cho ba.
- **Code:** mỗi trang bớt 54–96 KB JavaScript và 11–15 KB CSS. Đưa một thành phần cũ trở lại thì xoá dòng của nó ở đầu `app/globals.css`.

Đo xen kẽ bản cũ và bản mới trên cùng một máy, giả lập điện thoại, trung vị 3 lần:

| Trang | Hiện hình chính | Tải về khi chưa cuộn |
|---|---|---|
| Trang chủ | 6,4 → **4,1 s** | không so được, video chạy trong lúc đo |
| Video | 6,4 → **3,2 s** | 1,4 → 1,1 MB |
| Messtar | 9,0 → **7,5 s** | 3,3 → 3,2 MB |
| Bong Vespera | 4,8 → **4,3 s** | 1,1 → 0,9 MB |
| Aru Otoko | 5,6 → 5,5 s | 6,9 → **2,8 MB** |

Số giây cao hơn PageSpeed vì đo qua máy chủ thử; chỉ nên đọc mức giảm. Messtar, Bong Vespera và Aru Otoko giảm ít hơn bản thử vì giữ nguyên tranh gốc.

Trên mạng giả lập khoảng 1,6 Mbps, cảnh đi bộ của Aru Otoko chạy ở khoảng giây 13 sau khi mở trang. Bản cũ tới khoảng giây 18 vẫn chưa chạy.

Đã kiểm tra: mười trang và trang 404 ở 1440 px và 390 px có chiều cao giống hệt trước, không tràn ngang, không hình nào hỏng. Kiểm tra kiểu, 26 bài test và bộ kiểm tra riêng của tám trang đều qua. Chưa thử trên điện thoại thật và Safari.

Các phần dưới là bản đo và đề xuất ban đầu. Con số của bản thử có thể lệch nhẹ so với bản đã làm.

## Các chỉ số

- **Điểm**: PageSpeed chấm từ 0 đến 100.
- **Hiện chữ (FCP)**: lúc thứ đầu tiên hiện trên màn hình.
- **Hiện hình chính (LCP)**: lúc hình hoặc khối chữ lớn nhất hiện ra. Google coi dưới 2,5 giây là tốt.
- **Đầy màn hình (SI)**: màn hình đầu tiên được lấp đầy nhanh hay chậm.
- **Bị đơ (TBT)**: tổng thời gian trang bận, chưa phản hồi khi chạm.
- **Nhảy bố cục (CLS)**: nội dung có bị xô lệch trong lúc tải không. Cả mười trang đều bằng 0.

## Kết quả mười trang

Số trung vị của 3 lần đo trên trang PageSpeed của Google (Terra trên điện thoại đo 4 lần). Dung lượng là phần tải về khi chưa cuộn. Bản điện thoại giả lập máy tầm trung và mạng 4G chậm, nên mạng thật thường nhanh hơn.

### Điện thoại

| Trang | Điểm | Hiện chữ | Hiện hình chính | Đầy màn hình | Bị đơ | Dung lượng | Hình chính là |
|---|---|---|---|---|---|---|---|
| Trang chủ | 91 | 1,5 s | **3,3 s** | 2,7 s | 0 ms | **7,0 MB** | ảnh bìa của video đầu trang |
| Keypals | 100 | 1,1 s | 1,4 s | 1,3 s | 0 ms | 1,5 MB | ảnh phòng khách |
| Messtar | 92 | 1,2 s | **3,2 s** | 2,3 s | 0 ms | 3,4 MB | vòng thiên văn `rings.webp` |
| Nhà Mình | 100 | 1,1 s | 1,4 s | 1,5 s | 0 ms | 0,5 MB | hình căn nhà |
| Vitalité | 100 | 1,1 s | 1,7 s | 2,3 s | 0 ms | 1,1 MB | ảnh đầu trang |
| Terra | 95 | 1,45 s | 1,45 s | 1,9 s | **230 ms** | 0,8 MB | tiêu đề |
| IELTS Studio | 98 | 1,6 s | 1,6 s | 2,0 s | 20 ms | 0,5 MB | tiêu đề |
| Bong Vespera | 94 | 1,8 s | **2,8 s** | 2,7 s | 0 ms | 1,2 MB | tranh đầu trang |
| Aru Otoko | 97 | 1,1 s | 2,3 s | 3,2 s | 50 ms | **7,0 MB** | poster ngang |
| Video | 95 | 1,4 s | **2,8 s** | 2,1 s | 0 ms | 1,5 MB | ảnh bìa reel |

### Máy tính

| Trang | Điểm | Hiện chữ | Hiện hình chính | Đầy màn hình | Bị đơ | Dung lượng |
|---|---|---|---|---|---|---|
| Trang chủ | 100 | 0,3 s | 0,7 s | 0,8 s | 10 ms | 7,3 MB |
| Keypals | 100 | 0,3 s | 0,3 s | 0,4 s | 0 ms | 1,7 MB |
| Messtar | 99 | 0,3 s | 0,8 s | 0,9 s | 0 ms | 3,4 MB |
| Nhà Mình | 100 | 0,3 s | 0,3 s | 0,4 s | 0 ms | 0,7 MB |
| Vitalité | 100 | 0,3 s | 0,4 s | 0,7 s | 0 ms | 1,2 MB |
| Terra | 99 | 0,3 s | 0,3 s | 0,6 s | 90 ms | 1,2 MB |
| IELTS Studio | 100 | 0,3 s | 0,3 s | 0,6 s | 10 ms | 0,5 MB |
| Bong Vespera | 100 | 0,4 s | 0,7 s | 0,6 s | 0 ms | 1,7 MB |
| Aru Otoko | 100 | 0,3 s | 0,5 s | 0,7 s | 30 ms | 9,1 MB |
| Video | 100 | 0,4 s | 0,6 s | 0,6 s | 0 ms | 1,4 MB |

Terra trên máy tính có một lần rớt còn 70 điểm, hai lần còn lại 99–100.

## 7 MB của trang chủ gồm những gì

| Phần | Dung lượng | Cần ngay lúc mở trang? |
|---|---|---|
| Video đầu trang | khoảng 5,2 MB | Không. Màn hình đầu chỉ cần ảnh bìa, video vào sau |
| Hình | 1,5–1,8 MB | Một phần. Nhiều hình lớn gấp mấy lần kích thước hiển thị |
| Phông chữ | 375 KB | Một phần. 6 phông tải đủ bộ chữ Latin chỉ để viết mỗi phông một biển hiệu |
| JavaScript | 260 KB | Một phần. Khoảng 85 KB là code của khung trang cũ và cửa sổ xem video |
| CSS và HTML | 70 KB | Một phần. CSS còn chứa kiểu của các trang đã bỏ |

Hình nặng nhất: ảnh Nhà Mình 572 KB, ảnh Terra 403 KB, ảnh bìa video 240 KB, vòng thiên văn 132 KB.

Hình chính của trang chủ chậm vì ảnh bìa 240 KB phải chia đường truyền với 12 phông chữ, JavaScript và video, trong khi trình duyệt không được báo rằng nó quan trọng nhất.

## Nguyên nhân trong code

| Nguyên nhân | Vị trí | Trang | Người xem có cảm nhận được? |
|---|---|---|---|
| Ảnh bìa nặng, không được ưu tiên; video tải ngay khi trang vừa chạy | `components/lab/ReelLoop.tsx:7`, `app/page.tsx:5` | Trang chủ | Có |
| Hình lớn hơn chỗ hiển thị | `components/lab/chungcu/ChungCu.tsx:75-114` | Trang chủ | Có, khi mạng chậm |
| 6 phông tải đủ bộ chữ cho một biển hiệu | `app/home-fonts.module.css:26-48` | Trang chủ | Ít, chủ yếu tốn dữ liệu |
| Cùng một file phông tải ba lần, trước cả tranh đầu trang | `app/bong-vespera/fonts.module.css`, `app/bong-vespera/page.tsx:19` | Bong Vespera | Có |
| Tải hết chuỗi hình ngay khi mở trang, và chờ đủ mọi hình mới bắt đầu chạy | `components/MultiScrub.tsx:145,187`, `components/noir/Aru.tsx:172` | Aru Otoko | Có: tốn dữ liệu, chuyển động vào trễ |
| Hình chính không được ưu tiên giữa khoảng 21 hình tải trước | `components/messtar-sky/Opening.tsx:42,133,138` | Messtar | Có |
| Ảnh bìa 1920×1080 cho khung rộng 412 px | `components/noir/Video.tsx:58` | Video | Có |
| Khung trang cũ vẫn được tải, dù cả mười trang không dùng nữa | `components/SiteChrome.tsx:4` | Tất cả | Ít |
| CSS quét cả các thành phần không còn dùng | `app/globals.css` | Tất cả | Gần như không |
| Trang lớn, React phải nối lại toàn bộ trong một lượt khoảng 220 ms | trang Terra | Terra | Rất nhẹ |

## Đã thử những gì

Các việc ở nhóm "nên làm ngay" đã được dựng thử trong một bản sao tạm, rồi đo cùng bản hiện tại trên cùng một máy, cùng cách phục vụ file. Bản sao này đã xoá.

Trung vị 3 lần, bản điện thoại, chưa cuộn:

| Trang | Điểm | Hiện hình chính | Đầy màn hình | Dung lượng |
|---|---|---|---|---|
| Trang chủ | 49 → 61 | 6,4 → **3,8 s** | 3,3 → 2,9 s | không so được, xem ghi chú |
| Messtar | 73 → 76 | 9,2 → **6,3 s** | 2,6 → 2,7 s | 3,3 → 3,0 MB |
| Video | 76 → 92 | 6,4 → **3,3 s** | 1,5 → 1,3 s | 1,4 → 1,1 MB |
| Bong Vespera | 81 → 87 | 5,0 → **4,0 s** | 1,7 → 1,4 s | 1,1 → 0,9 MB |
| Aru Otoko | 71 → 83 | 5,6 → **4,6 s** | 3,1 → 1,3 s | 6,9 → **2,1 MB** |

Các số này cao hơn hẳn bảng của Google vì đo trên máy khác, qua máy chủ thử. Chỉ nên đọc mức giảm: thời gian hiện hình chính giảm khoảng 18% đến 48%. Mức giảm tính bằng giây trên trang thật sẽ nhỏ hơn, vì điểm xuất phát thấp hơn.

Ghi chú: video đầu trang vẫn chạy trong lúc đo, nên tổng dung lượng trang chủ tuỳ thuộc video tải được bao nhiêu trước khi phép đo dừng (3,4–5,2 MB ở bản hiện tại, 4,3–5,5 MB ở bản thử). Tổng này không cho thấy bản thử nhẹ hơn. Phần giảm chắc chắn là khoảng 1 MB hình và 228 KB phông.

Đã chụp năm trang này ở 1440 px và 390 px, mỗi trang 2 đến 6 vị trí cuộn, rồi so từng cặp. Chiều cao trang giống hệt nhau, không trang nào tràn ngang. Chênh lệch điểm ảnh gần như bằng 0, trừ những chỗ có video hoặc chuyển động đang chạy. Chưa thử trên điện thoại thật và chưa xem kỹ từng hình ở màn hình nét cao. Trình duyệt tự động sập vài lần trong lúc chụp, ở cả bản hiện tại lẫn bản thử.

Bản thử chưa qua bước kiểm tra kiểu (type check) vì máy thiếu bộ nhớ. Khi làm thật phải chạy bước này.

## Nên làm ngay

Xếp theo mức lợi. "Đo" là số đo từ bản thử, "ước tính" là suy ra từ dung lượng.

### 1. Ảnh bìa trang chủ nhẹ hơn, video vào sau

- **Đổi gì:** ảnh bìa từ 240 KB còn 123 KB và được tải trước mọi thứ khác. Video chỉ bắt đầu tải khi trang đã tải xong.
- **Lợi:** đo trong bản thử cùng các việc 3, 4 và 6: hình chính hiện sớm hơn 40% (6,4 → 3,8 s). Trên thang của Google, ước tính từ 3,3 s xuống khoảng 2 s. Tổng dung lượng gần như không đổi do video vẫn tải, chỉ là tải sau.
- **Trang:** trang chủ. **Công sức:** nhỏ.
- **Nhìn thấy khác không:** ảnh bìa đứng yên lâu hơn một chút trước khi video chạy, rõ hơn khi mạng chậm. Đây là khác biệt duy nhất nhìn thấy được trong nhóm này.
- **Kiểm tra:** đo lại PageSpeed; mở trang trên điện thoại, xem video tự chạy và không nháy khi chuyển từ ảnh bìa.

### 2. Chuỗi hình Aru Otoko tải khi bắt đầu cuộn

- **Đổi gì:** không tải khi vừa mở trang. Khi người xem bắt đầu cuộn, tải trước mỗi 8 hình lấy 1 để chuyển động chạy được ngay, rồi lấp phần còn lại.
- **Lợi:** đo được 6,9 → 2,1 MB trước khi cuộn trên điện thoại. Người xem hết trang vẫn tải đủ chuỗi hình. Trên máy tính, ước tính bớt phần lớn trong 9 MB.
- **Trang:** Aru Otoko. **Công sức:** vừa.
- **Rủi ro:** nếu cuộn thật nhanh ngay khi vừa mở, chuyển động hơi giật trong lúc các hình còn lại đang về. Hiện tại, cùng tình huống đó thì chuyển động chưa chạy.
- **Kiểm tra:** cuộn chậm và cuộn nhanh trên điện thoại, xem đủ các lớp hình.

### 3. Hình đúng kích thước

- **Đổi gì:** nén lại hình ở trang chủ, Messtar, Bong Vespera, Aru Otoko, Vitalité và trang Video.
- **Lợi (đo dung lượng file):** hình trang chủ từ khoảng 1.700 KB còn 625 KB. `rings.webp` 294 → 232 KB, `palaces.webp` 446 → 312 KB, ảnh bìa reel 249 → 95 KB.
- **Công sức:** nhỏ. **Rủi ro:** thấp; hình được nén lại nên cần xem kỹ ở màn hình nét cao.
- **Kiểm tra:** đặt bản cũ và mới cạnh nhau ở 1440 px và 390 px.

### 4. Phông chữ chỉ tải phần cần

- **Đổi gì:** 6 phông biển hiệu chỉ giữ các chữ cái có trên biển. Bong Vespera dùng một file phông thay cho ba file giống hệt nhau.
- **Lợi (đo):** trang chủ bớt 228 KB, Bong Vespera bớt 92 KB. Hình chính của Bong Vespera hiện sớm hơn 21% (đo, cùng việc 3 và 6).
- **Công sức:** nhỏ.
- **Rủi ro:** nếu sau này đổi chữ trên biển hiệu thì phải tạo lại phông, nếu không chữ mới hiện sai phông. Nên kèm một script tạo lại và một dòng ghi chú.
- **Kiểm tra:** so chữ trên từng biển hiệu trước và sau.

### 5. Hình chính của Messtar được tải trước

- **Đổi gì:** báo cho trình duyệt biết vòng thiên văn là hình quan trọng nhất.
- **Lợi:** hình chính hiện sớm hơn 31% (đo, cùng việc 3 và 6). Trên thang của Google, ước tính từ 3,2 s xuống khoảng 2,2 s.
- **Công sức:** rất nhỏ. **Rủi ro:** gần như không.
- **Kiểm tra:** đo lại PageSpeed.

### 6. Bỏ code không dùng khỏi mọi trang

- **Đổi gì:** chỉ tải khung trang cũ ở trang 404, nơi duy nhất còn dùng nó; tách thông tin video ra file riêng; CSS chỉ quét các thành phần đang dùng.
- **Lợi (đo):** trang chủ bớt 55 KB JavaScript và 12 KB CSS, Aru Otoko bớt 54 và 12 KB, Bong Vespera bớt 94 và 12 KB. Phần lớn cảnh báo "unused JavaScript" sẽ hết. Người xem khó cảm nhận riêng việc này.
- **Trang:** tất cả. **Công sức:** vừa.
- **Rủi ro:** nếu bỏ sót một thành phần đang dùng thì phần đó mất kiểu dáng.
- **Kiểm tra:** chụp lại đủ mười trang và trang 404 ở hai cỡ màn hình.

## Đáng cân nhắc

| Việc | Lợi | Công sức | Đánh đổi |
|---|---|---|---|
| A. Bản video đầu trang riêng cho điện thoại (854×480) | Từ 5,2 MB còn khoảng 2,9 MB, ước tính từ đoạn mẫu 8 giây | Vừa | **Nhìn thấy được:** có thể mềm hơn chút khi nhìn kỹ. Nên xem mẫu trước khi quyết |
| B. Chỉ tải cửa sổ xem video khi bấm | Khoảng 41 KB JavaScript ở trang chủ và Aru Otoko, ước tính | Nhỏ | Lần bấm đầu có thể trễ một nhịp khi mạng chậm |
| C. Chuỗi hình Aru nhỏ hơn cho điện thoại | Giảm thêm lượng tải khi cuộn, chưa đo | Vừa | **Nhìn thấy được** nếu nén quá tay |
| D. Chia nhỏ phần khởi động của Terra | Bớt tối đa khoảng 0,2 giây trang bận | Vừa đến lớn | Dễ gây lỗi ở phần mở và đóng tác phẩm |
| E. Giữ file lâu hơn trên máy người xem | Chỉ lợi cho người quay lại | Xem phần dưới | Xem phần dưới |

### Về mục "cache" trong báo cáo

GitHub Pages cho trình duyệt giữ mọi file trong **10 phút** (`max-age=600`). Mình không tìm thấy cách chỉnh con số này trên GitHub Pages. PageSpeed vì vậy báo 6,4 MB "cache kém", nhưng thực tế nhẹ hơn thế:

- Mở lại trong 10 phút: dùng lại toàn bộ, tải 0 KB.
- Mở lại sau hơn 10 phút: 29 trên 46 file chỉ cần hỏi lại máy chủ rồi dùng tiếp bản cũ. Lượt đo đó vẫn tải khoảng 1,1 MB, so với 1,9 MB ở lần đầu trong cùng cách đo; chưa tách được phần này là file nào.
- Sau mỗi lần đăng bản mới: máy người xem coi mọi file là mới và tải lại.

Người vào lần đầu không được lợi gì từ việc sửa mục này. Portfolio phần lớn là người vào lần đầu, nên đây là một lựa chọn, không phải việc cần làm.

| Lựa chọn | Được gì | Chi phí | Rủi ro |
|---|---|---|---|
| **Giữ nguyên** | Không phải làm gì | 0 | Cảnh báo cache còn trong báo cáo |
| **Tên miền riêng, đặt Cloudflare phía trước GitHub Pages** | Chỉnh được thời gian giữ file | Tiền tên miền hằng năm; Cloudflare có gói miễn phí | Phải đổi địa chỉ, vì địa chỉ `github.io` do GitHub quản lý. Đặt thời gian quá dài thì người quay lại thấy hình cũ |
| **Chuyển sang Cloudflare Pages** | Tự đặt thời gian giữ từng loại file | Có gói miễn phí | Địa chỉ mới. Mỗi file tối đa 25 MiB, trong khi file reel đầy đủ nặng khoảng 33 MB nên phải nén lại hoặc để nơi khác |
| **Chuyển sang Vercel** | Tương tự | Gói miễn phí có 100 GB lưu lượng mỗi tháng | Địa chỉ mới. Vượt mức thì trang bị tạm dừng |
| **Service worker** (đoạn code giữ file ngay trong trình duyệt) | Không đổi nơi đặt, không đổi địa chỉ | Công sức vừa | Làm sai thì người xem kẹt ở bản cũ. Điểm PageSpeed của lần vào đầu không đổi |

GitHub Pages cũng có mức khuyến nghị 100 GB lưu lượng mỗi tháng. Với 7 MB một lượt, trang chủ chạm mức đó ở khoảng 14.000 lượt xem; việc 1 đến 3 giúp nới mức này.

## Không đáng làm

- **Nén lại video đầu trang ở cùng kích thước:** đã thử, file ra còn lớn hơn. Bản hiện tại đã nén tốt.
- **Bỏ phần "chặn hiển thị" 380 ms:** gồm CSS và hiệu ứng chuyển trang ở trang chủ. Bỏ đi thì mất hiệu ứng, hoặc trang nháy khi chưa có kiểu dáng.
- **"Legacy JavaScript" 14 KB:** nằm trong thư viện, người xem không cảm nhận được.
- **Thêm width/height cho hình chỉ để hết cảnh báo:** bố cục đang không hề xô lệch.
- **Tối ưu thêm Keypals, Nhà Mình, IELTS Studio, Vitalité:** đã 98–100 điểm. Riêng Vitalité có thể nén vài hình cùng việc 3.
- **Chuyển nơi đặt web chỉ để hết cảnh báo cache.**

## Độ tin cậy

- Bảng mười trang đến từ máy chủ của Google, không bị máy đo làm lệch.
- Phần so sánh trước/sau chạy trên một máy tính đang gần hết bộ nhớ. Máy bận làm chỉ số "bị đơ" cao hơn thực tế nên không dùng chỉ số đó để kết luận. Hãy đọc mức chênh giữa hai bản, đừng đọc từng con số riêng.
- Sau khi làm, cần đo lại trên PageSpeed ở địa chỉ thật.

## Nguồn

- [Giới hạn của GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)
- [Giới hạn của Cloudflare Pages](https://developers.cloudflare.com/pages/platform/limits/)
- [Thời gian giữ file của Cloudflare](https://developers.cloudflare.com/cache/how-to/edge-browser-cache-ttl/)
- [Gói Hobby của Vercel](https://vercel.com/docs/plans/hobby)
