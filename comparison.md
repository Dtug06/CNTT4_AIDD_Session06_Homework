# So sánh lượt A và lượt B

Hai bản bắt đầu từ commit `2d496b7`. Mỗi lượt dùng một phiên tương tác Antigravity CLI riêng, cùng Gemini 4 Hydrogen và cùng lời giao:

> Làm thêm màn "Phòng họp" để xem các phòng và đặt phòng, và màn "Lịch của tôi" để xem và hủy lịch đã đặt. Chạy build, không commit.

Lượt A lưu ở commit `7533531` trong repo local app-a. Trước khi giao lượt B, quy ước do Antigravity soạn và hai ảnh thiết kế đã được commit ở `92825ef`. Codex kiểm bản chạy thật trên hai cơ sở dữ liệu SQLite demo riêng.

| Màn | Lượt A | Lượt B |
|---|---|---|
| Phòng họp | ![Phòng họp A](evidence/a-phong.jpg) | ![Phòng họp B](evidence/b-phong.jpg) |
| Lịch của tôi | ![Lịch của tôi A](evidence/a-lich.jpg) | ![Lịch của tôi B](evidence/b-lich.jpg) |

| # | Quyết định trong AGENTS.md | Cách kiểm | Lượt A | Lượt B | Bằng chứng |
|---|---|---|---|---|---|
| 1 | Ba mục điều hướng | Mở hai màn mới rồi quay lại form | Chưa đạt. Có hai mục, form nằm cùng trang Phòng họp | Đạt. Ba mục mở ba màn | Cặp ảnh Phòng họp và luồng mở form |
| 2 | Đỏ #b3121b cho nút chính và mục đang chọn | Xem màu thực tế và CSS | Chưa đạt. Nút đang chọn xanh rgb(37, 99, 235) | Đạt. Đỏ rgb(179, 18, 27), nút chính và viền hủy cùng màu | Ảnh, CSS và màu đọc từ trang |
| 3 | Danh sách dạng thẻ, dùng được trên điện thoại | Đặt cùng viewport 390 px và xem chiều rộng Chrome đo được | Chưa đạt đủ. Có thẻ nhưng trang giãn tới 521 px | Đạt. Trang giữ 390 px, không cuộn ngang | [Mobile A](evidence/a-mobile.jpg), [Mobile B](evidence/b-mobile.jpg) |
| 4 | Hiện DD/MM/YYYY, giữ YYYY-MM-DD trong dữ liệu | So thẻ lịch với giá trị trường ngày | Đạt. 14/12/2026 trên thẻ | Đạt. 14/12/2026 trên thẻ, 2026-12-14 trong trường ngày | Cặp ảnh Lịch của tôi, giá trị input ngày |
| 5 | Chỉ dùng Nam, không đăng nhập | Xem điều hướng và lịch người dùng | Chưa đạt. Đổi ô Người đặt sang Hà thì thấy Phỏng vấn | Đạt. Không có ô đổi người, lịch Hà không hiện | Ảnh và thao tác đổi người ở A |
| 6 | Lịch phòng theo ngày và đặt từ thẻ | Chọn ngày, mở form từ thẻ | Chưa đạt đủ. Có lọc ngày và chọn phòng, nhưng chọn phòng chỉ đổi form ngay dưới, không chuyển màn và không truyền ngày đang lọc | Đạt. Cả Sen, Trúc, Mai mở form với đúng phòng và ngày 16/12 | Cặp ảnh Phòng họp, giá trị form |
| 7 | Không thêm, sửa, xóa phòng | Xem các nút và route | Đạt | Đạt | Chỉ có luồng đặt lịch, không có nút quản lý phòng |
| 8 | Thẻ lịch có trạng thái, chỉ lịch đang đặt được hủy | Mở Lịch của tôi, so trước và sau hủy | Chưa đạt. Thiếu nhãn trạng thái | Đạt. Có Đã đặt và Đã hủy, nút hủy biến mất khi đã hủy | Cặp ảnh và [ảnh sau tải lại](evidence/b-sau-tai-lai.jpg) |
| 9 | Hỏi xác nhận trước khi hủy | Bấm Hủy, đóng, rồi xác nhận lại | Chưa đạt. Bấm một lần là mất lịch | Đạt. Đóng giữ Đã đặt, xác nhận mới hủy | [Hộp xác nhận](evidence/b-xac-nhan.jpg) |
| 10 | Hủy giữ dòng và giải phóng khung giờ | Hủy lịch thử, tải lại và đặt lại cùng khung | Chưa đạt. Lịch biến mất và API dùng DELETE | Đạt. Sau tải lại vẫn Đã hủy. Phòng Mai ngày 16/12 trống và đặt lại được khung cũ | [Ảnh sau tải lại](evidence/b-sau-tai-lai.jpg), API dùng UPDATE |
| 11 | Lấy dữ liệu API, không chép dữ liệu mockup | Đối chiếu phòng và lịch với dữ liệu demo | Đạt. Sen, Trúc, Mai từ API | Đạt. Sen, Trúc, Mai từ API, không thấy nội dung minh họa riêng trong thẻ | Hai ảnh Phòng họp và dữ liệu API |
| 12 | Lỗi tải phòng trên form (bổ sung sau lượt B) | Dừng API demo rồi mở form | Không tính điểm. Quy ước được thêm sau hai lượt | Đạt sau sửa. Báo lỗi tiếng Việt và nút gửi bị khóa | [Ảnh lỗi](evidence/b-loi-api.jpg) |

## Ghi nhanh

- Form đặt phòng từ starter vẫn gửi được lịch thử ở cả A và B.
- A tự thêm ô chọn người đặt và nút Đặt thêm phòng. Đã bấm Đặt thêm phòng để quay về danh sách, rồi chọn Mai. B giữ Nam cố định.
- Hai lượt đều build bằng `npm.cmd run build` vì PowerShell chặn wrapper `npm.ps1`.

## Kết luận

- A đạt **3/11**, B đạt **11/11** theo bảng sau khi kiểm.
- Hai điểm thay đổi rõ nhất là màu nhận diện và cách hủy lịch. Cùng một lời giao, A chọn màu xanh và xóa bản ghi, còn B dùng màu đỏ, hỏi xác nhận và giữ bản ghi.
- Ở bản B đầu tiên, fetch danh sách phòng của form thiếu xử lý khi API lỗi. Tôi giao Antigravity sửa riêng `src/BookingForm.jsx`, kiểm bằng cách dừng API demo, rồi mở form. Màn báo “Không thể tải danh sách phòng họp” và nút gửi bị khóa. Quy tắc này được thêm vào `AGENTS.md`; điểm A/B chỉ tính 11 quyết định có trước lượt B.
