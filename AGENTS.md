# AGENTS.md

Các quyết định sản phẩm và giao diện cần tuân thủ khi phát triển ứng dụng (mỗi quyết định đều kiểm tra được trực tiếp trên web):

1. **Điều hướng 3 màn hình**: Thanh trên cùng hiển thị tên ứng dụng `Đặt phòng họp` và 3 mục `Đặt phòng`, `Phòng họp`, `Lịch của tôi`; bấm từng mục sẽ chuyển sang màn hình tương ứng.
2. **Màu chủ đạo `#b3121b`**: Dùng màu đỏ `#b3121b` cho chữ `Đặt phòng họp`, mục điều hướng đang chọn (chữ và gạch chân), các nút chính (`Đặt phòng`, `Đặt phòng này`), và viền/chữ của nút `Hủy lịch`.
3. **Danh sách dạng thẻ, xem được trên điện thoại**: Mọi danh sách ở `Phòng họp` và `Lịch của tôi` đều trình bày bằng thẻ (card), không dùng bảng (`<table>`), và tự sắp xếp gọn trên màn hình điện thoại không bị tràn ngang.
4. **Định dạng ngày hiển thị `DD/MM/YYYY`**: Mọi ngày hiển thị cho người dùng (như bộ lọc ngày, thẻ lịch đặt) viết dạng `DD/MM/YYYY` (ví dụ `14/12/2026`); giá trị trường nhập ngày và dữ liệu gửi/nhận qua API vẫn giữ dạng `YYYY-MM-DD`.
5. **Chưa làm đăng nhập, chỉ có người dùng thử `Nam`**: Mở web dùng trực tiếp không qua màn hình đăng nhập; màn hình `Lịch của tôi` chỉ hiển thị các lịch của `Nam` (không hiện lịch của người khác như `Hà`).
6. **Màn hình `Phòng họp` theo ngày**: Cho phép chọn ngày để xem; mỗi thẻ phòng hiển thị tên phòng, `Sức chứa: X người`, các khung giờ đang được đặt trong ngày đó (`HH:MM–HH:MM đã đặt`, tính trên mọi lịch còn hiệu lực) hoặc `Còn trống cả ngày`, kèm nút `Đặt phòng này` để chuyển sang `Đặt phòng` với phòng và ngày tương ứng được chọn sẵn.
7. **Không thêm, sửa, xóa phòng họp**: Danh sách phòng do hành chính quản lý; ứng dụng không có giao diện và không hỗ trợ thao tác thêm, sửa hay xóa phòng họp.
8. **Màn hình `Lịch của tôi`**: Mỗi thẻ hiển thị tiêu đề cuộc họp, tên phòng, thời gian dạng `DD/MM/YYYY · HH:MM–HH:MM`, nhãn trạng thái (`Đã đặt` màu xanh nhạt hoặc `Đã hủy` màu xám nhạt); chỉ thẻ ở trạng thái `Đã đặt` mới hiện nút `Hủy lịch`.
9. **Hỏi xác nhận trước khi hủy lịch**: Khi bấm `Hủy lịch`, phải hiển thị hộp thoại xác nhận bằng tiếng Việt trước khi thực hiện hủy; nếu người dùng từ chối/đóng xác nhận thì lịch vẫn giữ trạng thái `Đã đặt`.
10. **Hủy lịch đổi trạng thái, không xóa dòng**: Sau khi xác nhận hủy, lịch vẫn còn trên `Lịch của tôi` với nhãn `Đã hủy` và mất nút `Hủy lịch` (tải lại trang vẫn giữ nguyên), đồng thời khung giờ đó không còn tính là đã đặt trên `Phòng họp` và có thể đặt lại.
11. **Không chép dữ liệu giả từ mockup**: Không đưa tên, ảnh hay dữ liệu minh họa chỉ có trong ảnh thiết kế (như `Ôn tập sprint`) vào ứng dụng; các màn hình chỉ hiển thị dữ liệu thực từ API.
12. **Lỗi tải phòng trên form**: Khi GET /api/rooms thất bại, màn Đặt phòng hiện thông báo tiếng Việt và vô hiệu hóa nút gửi khi chưa có phòng.
