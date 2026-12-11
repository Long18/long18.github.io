import type { PrivacyPolicy } from './privacy-policy';

/** Bản tiếng Việt của `privacy-en.ts`; sửa cả hai cùng lúc. */
export const PRIVACY_VI: PrivacyPolicy = {
  title: 'Quyền riêng tư',
  description: 'Trang portfolio này ghi lại gì về khách truy cập, để làm gì, ai nhận được và cách xoá.',
  updated: 'Cập nhật lần cuối ngày 8 tháng 12 năm 2026',
  intro:
    'Đây là portfolio cá nhân của {name}. Trang không bán gì và không có quảng cáo. Trang này nói rõ site ghi lại gì về bạn, để làm gì, dữ liệu đi đâu và cách xoá.',
  review: 'Xem lại lựa chọn quyền riêng tư',
  sections: [
    {
      id: 'who',
      heading: 'Ai chịu trách nhiệm',
      paragraphs: [
        '{name} vận hành trang này và quyết định trang ghi lại những gì. Mọi câu hỏi hay yêu cầu về dữ liệu của bạn, hãy gửi tới {email}.',
      ],
      items: [],
    },
    {
      id: 'choices',
      heading: 'Lựa chọn của bạn',
      paragraphs: [
        'Ở lần đầu ghé thăm, một bảng hỏi bạn chọn. Ngoài bản ghi lượt truy cập cơ bản bên dưới, không có gì được giữ lại cho tới khi bạn đồng ý. Nếu trình duyệt gửi tín hiệu Global Privacy Control, Trải nghiệm và Tiếp thị luôn tắt dù bạn chọn gì.',
      ],
      items: [
        'Tuỳ chọn: nhớ ngôn ngữ, chỉ trên thiết bị của bạn.',
        'Trải nghiệm: nối các lượt ghé thăm qua một mã ngẫu nhiên lưu trên thiết bị, để biết mọi người đi qua trang ra sao, và giữ XP của bạn.',
        'Tiếp thị: nhớ chiến dịch hoặc link chia sẻ đã đưa bạn tới đây.',
      ],
    },
    {
      id: 'every-visit',
      heading: 'Mỗi lượt truy cập ghi lại gì',
      paragraphs: [
        'Để biết trang nào hiệu quả và giữ trang chạy ổn, mỗi lượt truy cập gửi những thông tin sau về cơ sở dữ liệu của trang, dù bạn chọn gì:',
      ],
      items: [
        'Các trang đã xem và thao tác trên trang: vượt cổng, các màn, dự án đã mở, link đã bấm, đổi ngôn ngữ hay âm thanh, và thông báo lỗi.',
        'Một mã chỉ dùng cho lượt này, bị quên khi bạn đóng tab.',
        'Quốc gia, tra từ địa chỉ IP; tên trình duyệt và hệ điều hành, đọc từ user agent hoặc Client Hints khi trình duyệt cung cấp; mã model thiết bị khi Client Hints có; kích thước màn hình và múi giờ.',
        'Địa chỉ IP và user agent chỉ dưới dạng mã băm một chiều, dùng để chặn lạm dụng. Bản thân địa chỉ IP không được lưu.',
      ],
    },
    {
      id: 'experience',
      heading: 'Khi bạn đồng ý Trải nghiệm',
      paragraphs: ['Thêm vào đó:'],
      items: [
        'Một mã khách ngẫu nhiên lưu trên thiết bị, để nối các lượt ghé thăm của bạn.',
        'Thành phố và tên mạng (nhà mạng hoặc tổ chức của bạn), tra từ địa chỉ IP.',
        'XP bạn kiếm được, lưu trên thiết bị.',
      ],
    },
    {
      id: 'account',
      heading: 'Nếu bạn đăng nhập',
      paragraphs: [
        'Đăng nhập là tuỳ chọn; nó giữ XP của bạn trên mọi thiết bị. Trang lưu email và thời điểm bạn đăng nhập. Với Google hoặc GitHub, dịch vụ đó còn chia sẻ tên và ảnh đại diện của bạn. Bạn thấy chúng ở tài khoản của mình; {name} thấy chúng, cùng địa chỉ email của bạn, bên cạnh các lượt ghé thăm của bạn. Không ai khác thấy chúng.',
        'Khi bạn đã đăng nhập, những gì trang ghi lại được gắn với tài khoản. Nếu bạn đồng ý Trải nghiệm, các lượt ghé thăm trước đó trên cùng thiết bị và XP của chúng cũng vậy.',
      ],
      items: [],
    },
    {
      id: 'device',
      heading: 'Những gì lưu trong trình duyệt',
      paragraphs: [
        'Trang không đặt cookie quảng cáo. Trang giữ các mục sau trong bộ nhớ trình duyệt, và bạn có thể xoá bất cứ lúc nào:',
      ],
      items: [
        'Lựa chọn đồng ý và ngôn ngữ, và trong lượt này một ghi chú rằng phần mở đầu đã chạy.',
        'Mã lượt truy cập, và khi có Trải nghiệm, mã khách cùng XP của bạn.',
        'Khi bạn đăng nhập: phiên đăng nhập, và trong một giờ một ghi chú rằng đang đăng nhập dở.',
      ],
    },
    {
      id: 'others',
      heading: 'Ai khác nhận dữ liệu',
      paragraphs: ['Chỉ {name} đọc được những gì trang ghi lại. Các dịch vụ sau xử lý dữ liệu thay mặt trang:'],
      items: [
        'GitHub Pages phục vụ trang và giữ log máy chủ riêng.',
        'Supabase lưu bản ghi và tài khoản, và gửi email đăng nhập.',
        'ipapi.co nhận địa chỉ IP của bạn một lần mỗi lượt, để tra quốc gia (và thành phố, nhà mạng khi có Trải nghiệm).',
        'Google hoặc GitHub, chỉ khi bạn chọn đăng nhập bằng chúng.',
        'Video và game trên trang dự án đến từ các dịch vụ như YouTube, Vimeo hay itch.io. Chúng chỉ tải sau khi bạn bấm phát, và khi đó chính sách riêng của dịch vụ đó được áp dụng.',
      ],
    },
    {
      id: 'keep',
      heading: 'Giữ trong bao lâu',
      paragraphs: [
        'Hiện chưa có lịch xoá tự động: bản ghi được giữ cho tới khi {name} xoá hoặc bạn yêu cầu xoá.',
      ],
      items: [],
    },
    {
      id: 'rights',
      heading: 'Khi bạn đổi ý',
      paragraphs: [
        'Dùng nút bên dưới để mở lại bảng đồng ý và chọn lại. Người đã đăng nhập có thể xoá tài khoản ở trang Tiến độ của bạn: việc này xoá tài khoản, XP và mọi thứ được ghi dưới tài khoản, đồng thời xoá XP trên thiết bị đó. Muốn xem hay xoá bất cứ thứ gì khác, hãy viết tới {email}.',
      ],
      items: [],
    },
  ],
};
