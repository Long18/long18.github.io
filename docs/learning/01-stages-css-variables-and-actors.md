# Bài 1: Điều khiển stage SVG/DOM bằng biến CSS và lớp diễn viên 3D từ một con số cuộn

Status: Draft

Bài này gắn với D33 (stage là SVG/DOM, điều khiển bằng biến CSS) và D34 (lớp diễn viên 3D). Đọc `docs/design/stages-redesign.md` §7 và §13 trước.

## 1. Bài toán

Một con số duy nhất, tiến độ cuộn, phải điều khiển cả sáu màn hình: nền, chữ, thẻ, đồng xu, bản đồ (SVG/DOM) và những nhân vật "jelly" (3D). Không nơi nào được giữ tiến độ riêng, vì nhảy thẳng tới `t` phải cho đúng khung hình như cuộn tới đó.

## 2. Chúng ta đã làm gì

1. Lõi (`src/engine/core`) giữ cuộn, timeline và cổng. Lõi không import `three`, React hay DOM.
2. Mỗi stage là một `StageView`: `vars(t)` là hàm thuần trả về các biến CSS (`--bar`, `--carry-i`...) cho tiến độ cục bộ `t`. Host (`dom-stage-host.ts`) chỉ ghi các biến đó lên `<section>` đang hiện; CSS lo phần còn lại.
3. Mỗi stage cũng xuất `cast(t, layout)`: hàm thuần trả về tư thế của diễn viên (vị trí theo px CSS, hướng, hành động, pha, đạo cụ). `layout` được đọc từ các phần tử `data-actor-anchor` trong DOM của stage.
4. Một canvas `three` duy nhất (`src/engine/actors/**`) nằm cố định trên host, `aria-hidden`, `pointer-events: none`, camera trực giao với 1 đơn vị = 1 px CSS, nên diễn viên khớp với neo DOM ở mọi độ rộng.
5. Chế độ giảm chuyển động áp `t = 1` và `idle`; tier `low` giảm một nửa đám đông; không có WebGL thì bỏ lớp diễn viên, stage vẫn đọc được.

## 3. Quy tắc rút ra

- Không dùng `transition` cho chuyển động theo cuộn: chuyển động được "scrub" bằng biến CSS (dùng thuộc tính riêng `translate`, `scale`). Có `transition` thì hình trễ so với con số cuộn: khung hình sai khi nhảy. Chỉ cú lật đồng xu mới được `transition`.
- Hiệu ứng một lần (nháy, lật, nảy) gắn lên phần tử bên trong, không gắn lên phần tử mà `vars` đang điều khiển: nếu không hai bên giành nhau thuộc tính, và hiệu ứng bị ghi đè.
- Không tạo gì trong vòng lặp khung hình: diễn viên và geometry được gom vào pool, `stop()` giải phóng renderer, geometry, material, texture. Cấp phát mỗi khung gây giật và rò bộ nhớ.
- Neo đo lúc hiện stage và lúc resize, không đo mỗi khung hình: đọc layout mỗi khung ép trình duyệt tính lại bố cục.
- Chỉ làm thưa đám đông (diễn viên phụ) ở tier `low`; nhân vật chính kể chuyện không bao giờ bị bớt, nếu không màn hình mất ý nghĩa.
- `vars(t)` phải bao mọi khoá mà `update(dt)` ghi, vì `update` không bao giờ được reset.

## 4. Tự kiểm tra

- Vì sao `vars(t)` không được giữ trạng thái?
- Cuộn từ stage 2 sang 4 rồi quay lại: điều gì bảo đảm khung hình giống lần đầu?
- Muốn thêm một hành động mới cho diễn viên, bạn sửa ở đâu và không được đụng vào đâu?

## Known gaps

- Chưa đo hiệu năng lớp diễn viên trên điện thoại thật.
- Chưa có ví dụ mã đầy đủ; xem `src/engine/stages/stack/stack-cast.ts` và `stack-vars.ts` làm mẫu.
