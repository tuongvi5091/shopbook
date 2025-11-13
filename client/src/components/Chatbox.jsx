import React, { useState, useEffect, useCallback } from 'react';
import './Chatbox.css';

const Chatbox = () => {
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(true);
  const [cartItems, setCartItems] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState(null);
  const [customerInfo, setCustomerInfo] = useState({ name: '', phone: '', address: '' });
  const [orderConfirmed, setOrderConfirmed] = useState(false);
  const [hasGreeted, setHasGreeted] = useState(false);
  const [showInfoForm, setShowInfoForm] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!hasGreeted) {
      const initialMessage = 'Chào cậu! Chúng tôi có nhiều sách hay và thú vị đây, khám phá ngay nhé!';
      const productSuggestions = [
        { id: 1, name: 'Harry Potter và Hòn Đá Phù Thủy', price: '200.000 VNĐ', image: 'https://upload.wikimedia.org/wikipedia/en/6/6b/Harry_Potter_and_the_Philosopher%27s_Stone_Book_Cover.jpg' },
        { id: 2, name: 'Chúa Nhẫn - Hội Đồng Nhẫn', price: '300.000 VNĐ', image: 'https://upload.wikimedia.org/wikipedia/en/e/e9/First_Single_Volume_Edition_of_The_Lord_of_the_Rings.gif' },
        { id: 3, name: 'Đại Gia Gatsby', price: '150.000 VNĐ', image: 'https://upload.wikimedia.org/wikipedia/commons/7/7a/The_Great_Gatsby_Cover_1925_Retouched.jpg' },
      ];
      // Đảm bảo render đúng suggestions ngay từ đầu
      setMessages([{ text: initialMessage, sender: 'bot', suggestions: productSuggestions, quickReplies: ['Gợi ý sách', 'Thanh toán'] }]);
      setHasGreeted(true);
    }
  }, [hasGreeted]);

  const predefinedResponses = {
    suggestion: [
      'Tớ sẵn sàng gợi ý sách nha! Cậu cho tớ biết thể loại yêu thích hoặc độ tuổi để tớ gợi ý nhé?',
      'Sách shop có tiểu thuyết, khoa học, self-help. Cậu chia sẻ sở thích hoặc độ tuổi để tớ tư vấn chính xác hơn không?',
      'Cần gợi ý sách hả? Cậu nói tớ biết thể loại hoặc độ tuổi đi, tớ chọn giúp cậu!',
      'Tớ có thể gợi ý sách đây! Cậu cung cấp thể loại hoặc độ tuổi để tớ chọn phù hợp nhé?',
      'Muốn biết sách nào hợp? Cậu báo tớ sở thích hoặc độ tuổi để tớ tư vấn nha!'
    ],
    suggestionAdvice: [
      'Dựa trên thông tin của cậu, với độ tuổi 25, tớ gợi ý sách tiểu thuyết nha. Cậu thử xem sao nhé!',
      'Với độ tuổi 25, sách khoa học viễn tưởng sẽ vừa vặn nhất đấy cậu! Có cần tớ tư vấn thêm không?',
      'Cậu 25 tuổi thì sách self-help là hợp lý nhất nè. Cậu thấy ổn không?',
      'Tớ tính thử rồi, với độ tuổi 25, sách kinh điển sẽ chuẩn cho cậu. Thử xem sao nhé!',
      'Với độ tuổi 25, sách tiểu thuyết sẽ hay nhất. Cậu đồng ý không?'
    ],
    suggestionPartialAdvice: [
      'Cậu chỉ cho tớ biết độ tuổi 25, tớ tạm gợi ý sách tiểu thuyết nhé. Cung cấp thể loại để chính xác hơn nha!',
      'Với thể loại tiểu thuyết, tớ chưa có độ tuổi, nhưng sách kinh điển có thể phù hợp. Cậu cho tớ biết độ tuổi nhé!',
      'Dựa trên độ tuổi 25, sách self-help là hợp lý, nhưng cần thể loại để chắc chắn. Cậu bổ sung thêm đi!',
      'Thể loại khoa học thì sách viễn tưởng có thể ok, nhưng tớ cần độ tuổi để tư vấn chính xác. Cậu nói thêm nhé!',
      'Tớ đoán với độ tuổi 25 là sách tiểu thuyết, nhưng thể loại sẽ giúp tớ chính xác hơn. Cậu cho tớ biết nha!'
    ],
    suggestionProductList: [
      'Ok, đây là các sách hay có nha! Cậu chọn thử nhé:',
      'Dựa trên gợi ý cậu cần, đây là các sách nè: ',
      'Cậu muốn xem sách phù hợp hả? Đây là danh sách nhé:',
      'Tớ liệt kê sách cho cậu đây, chọn cái cậu thích nha:',
      'Đây là các sách theo gợi ý cậu, xem qua nhé!'
    ],
    price: [
      'Giá từ 100k - 500k nha! Cậu muốn xem sách nào cụ thể để tớ báo giá?',
      'Sách tiểu thuyết 150k, khoa học 250k, self-help 300k. Cậu thích sách nào để tớ chi tiết giá nhé?',
      'Giá siêu yêu từ 100k - 500k. Cậu chọn sách nào để tớ tư vấn thêm không?',
      'Sách từ 100k - 500k. Cậu muốn tớ gợi ý trong tầm giá nào đây?',
      'Giá dao động 100k - 500k. Cậu thích sách nào để tớ nói rõ hơn nha?'
    ],
    return: [
      'Đổi trả 7 ngày nếu còn nguyên nha! Cậu cần hỏi thêm gì không?',
      'Miễn phí đổi trả nếu lỗi, trong 7 ngày thôi. Cậu muốn chi tiết hơn không?',
      'Giữ tag để đổi trả trong 7 ngày nha! Cậu có thắc mắc gì không?',
      'Hỗ trợ đổi trả 7 ngày nếu chưa dùng. Cậu cần tớ giải thích thêm không?',
      'Chính sách đổi trả 7 ngày, miễn phí nếu lỗi. Cậu muốn biết thêm chi tiết không?'
    ],
    discount: [
      'Mua 2 tặng 1 hoặc giảm 20% từ 300k. Cậu chọn ngay nha!',
      'Giảm 15% đơn đầu, freeship nội thành. Cậu thấy ưu đãi nào hợp không?',
      'Ưu đãi hot: giảm 20% từ 300k. Cậu muốn áp dụng ngay không nè?',
      'Freeship toàn quốc hoặc giảm 15% cho khách mới. Cậu thích không?',
      'Mua từ 300k giảm 20% hoặc freeship. Cậu chọn ưu đãi nào nha?'
    ],
    delivery: [
      'Giao hàng 2-3 ngày, freeship từ 300k. Cậu hỏi thêm gì không nha?',
      'Ship nhanh 2-3 ngày, freeship nội thành. Cậu cần chi tiết không?',
      'Giao tận nơi trong 2-3 ngày. Cậu có thắc mắc gì không?',
      'Đơn giao 2-3 ngày, freeship trên 300k. Cậu muốn biết thêm không?',
      'Thời gian giao 2-3 ngày. Cậu cần hỗ trợ gì nữa không nha?'
    ],
    complaint: [
      'Xin lỗi nếu có lỗi nha! Cậu kể tớ nghe để xử lý ngay nhé!',
      'Có vấn đề gì hả? Tớ hỗ trợ cậu liền đây nha!',
      'Tớ xin lỗi nếu cậu không ưng! Cậu kể tớ nghe để fix nha!',
      'Lỗi gì vậy? Tớ khắc phục ngay cho cậu đây!',
      'Có gì không ổn hả? Tớ lo ngay cho cậu nha!'
    ],
    orderStatus: [
      'Đơn đang xử lý, mã #12345, giao 2-3 ngày nha!',
      'Đơn #12345 đang giao, dự kiến đến hôm nay 2-4 PM.',
      'Đơn ok, mã #12345, giao 2-3 ngày, tớ update qua SĐT!',
      'Đơn #12345 trên đường rồi nha! Sẽ đến sớm thôi!',
      'Đơn #12345 an toàn, giao 2-3 ngày. Cậu hỏi thêm không nha?'
    ],
    offTopic: [
      'Chủ đề hay nè! Nhưng chúng tôi có sách siêu hay, cậu thử xem nhé!',
      'Lạc đề rồi nha! Hãy thử sách hay từ cửa hàng, cậu sẽ thích đấy!',
      'Thú vị quá, nhưng sách hay đang chờ cậu khám phá nè!',
      'Wow, hay nha! Quay lại để chọn sách hay, cậu sẽ mê lắm!',
      'Đi xa rồi nè! Cậu xem sách hay đi, tớ cam kết thú vị lắm đấy!'
    ],
    orderConfirmation: [
      'Cảm ơn cậu đã chốt đơn! Đơn sẽ giao trong 2-3 ngày, mã #12345 qua SĐT nhé! Mã giảm 10% lần sau: ABC123',
      'Cảm ơn cậu nhé! Đơn đã chốt, giao 2-3 ngày với mã #12345, tớ gửi qua SĐT. Mã giảm 10%: ABC123',
      'Cảm ơn cậu đã ok! Đơn #12345 sẽ giao 2-3 ngày, tớ nhắn qua SĐT. Dùng mã ABC123 giảm 10% lần sau!',
      'Cảm ơn cậu nhiều! Đơn chốt rồi, mã #12345, giao 2-3 ngày qua SĐT. Mã ABC123 giảm 10% cho lần sau!',
      'Cảm ơn cậu đã chốt! Đơn #12345 giao 2-3 ngày, tớ gửi qua SĐT. Nhớ mã ABC123 giảm 10% nha!'
    ]
  };

  const paymentOptions = [
    { id: 1, name: 'Thanh toán QR Vietcombank', text: 'STK: 1027580508, Lê Thị Tuong Vi. Quét mã QR nhé!', qr: 'https://qrco.de/bg4FTG' },
    { id: 2, name: 'Chuyển khoản/COD', text: 'Nhập thông tin chuyển khoản hoặc COD.' },
  ];

  const getRandomResponse = useCallback((responses) => responses[Math.floor(Math.random() * responses.length)], []);

  const handleSendMessage = useCallback(() => {
    if (!inputMessage.trim()) return;
    setMessages(prev => [...prev, { text: inputMessage, sender: 'user' }]);
    setInputMessage('');

    setTimeout(() => {
      const lowerInput = inputMessage.toLowerCase();
      let botResponse;

      if (lowerInput.includes('gợi ý') || lowerInput.includes('sách') || lowerInput.includes('recommend')) {
        botResponse = getRandomResponse(predefinedResponses.suggestion);
      } else if (lowerInput.includes('giá') || lowerInput.includes('bao nhiêu') || lowerInput.includes('price')) {
        botResponse = getRandomResponse(predefinedResponses.price);
      } else if (lowerInput.includes('đổi') || lowerInput.includes('trả') || lowerInput.includes('return')) {
        botResponse = getRandomResponse(predefinedResponses.return);
      } else if (lowerInput.includes('ưu đãi') || lowerInput.includes('khuyến mãi') || lowerInput.includes('discount')) {
        botResponse = getRandomResponse(predefinedResponses.discount);
      } else if (lowerInput.includes('giao') || lowerInput.includes('hàng') || lowerInput.includes('delivery')) {
        botResponse = getRandomResponse(predefinedResponses.delivery);
      } else if (lowerInput.includes('khiếu nại') || lowerInput.includes('lỗi') || lowerInput.includes('complaint')) {
        botResponse = getRandomResponse(predefinedResponses.complaint);
      } else if (lowerInput.includes('trạng thái') || lowerInput.includes('đơn hàng') || lowerInput.includes('status')) {
        botResponse = getRandomResponse(predefinedResponses.orderStatus);
      } else if (lowerInput.includes('có') && (lowerInput.includes('gợi ý') || lowerInput.includes('sách'))) {
        botResponse = getRandomResponse(predefinedResponses.suggestionProductList);
        const productSuggestions = [
          { id: 1, name: 'Harry Potter và Hòn Đá Phù Thủy', price: '200.000 VNĐ', image: 'https://upload.wikimedia.org/wikipedia/en/6/6b/Harry_Potter_and_the_Philosopher%27s_Stone_Book_Cover.jpg' },
          { id: 2, name: 'Chúa Nhẫn - Hội Đồng Nhẫn', price: '300.000 VNĐ', image: 'https://upload.wikimedia.org/wikipedia/en/e/e9/First_Single_Volume_Edition_of_The_Lord_of_the_Rings.gif' },
          { id: 3, name: 'Đại Gia Gatsby', price: '150.000 VNĐ', image: 'https://upload.wikimedia.org/wikipedia/commons/7/7a/The_Great_Gatsby_Cover_1925_Retouched.jpg' },
        ];
        setMessages(prev => [...prev, { text: botResponse, sender: 'bot', suggestions: productSuggestions, quickReplies: ['Gợi ý sách', 'Thanh toán'] }]);
        return;
      } else if (/\d/.test(lowerInput)) {
        // Tự động nhận diện độ tuổi từ con số
        const ageMatch = lowerInput.match(/(\d+(?:\.\d+)?)(?:tuổi)?/i) || (messages[messages.length - 2]?.text.match(/độ tuổi (\d+)/i) ? { [1]: parseFloat(messages[messages.length - 2].text.match(/độ tuổi (\d+)/i)[1]) } : null);
        const age = ageMatch ? parseFloat(ageMatch[1]) : null;

        if (age) {
          // Gợi ý sách dựa trên độ tuổi
          let suggestedGenre = '';
          if (age <= 12) suggestedGenre = 'thiếu nhi';
          else if (age <= 18) suggestedGenre = 'teen';
          else suggestedGenre = 'người lớn';
          botResponse = `Dựa trên độ tuổi ${age}, tớ gợi ý sách thể loại ${suggestedGenre} nha. Cậu thấy ổn không?`;
        } else {
          botResponse = 'Tớ thấy có số, nhưng cần rõ ràng hơn về độ tuổi để gợi ý sách nhé!';
        }
      } else if ((lowerInput.includes('ok') || lowerInput.includes('chốt')) && messages[messages.length - 2]?.text.includes('gợi ý sách')) {
        // Xử lý khi người dùng xác nhận và muốn chốt đơn
        setMessages(prev => [...prev, { text: 'Cảm ơn cậu đã chọn sách! Hãy chọn phương thức thanh toán nha:', sender: 'bot', payment: paymentOptions }]);
        return;
      } else if (orderConfirmed && (lowerInput.includes('ok') || lowerInput.includes('chốt') || lowerInput.includes('hi') || lowerInput.includes('hello') || lowerInput.trim().length > 0)) {
        const initialMessage = 'Cảm ơn cậu đã mua hàng! Chúng tôi có nhiều sách hay khác, khám phá ngay nhé!';
        const productSuggestions = [
          { id: 1, name: 'Harry Potter và Hòn Đá Phù Thủy', price: '200.000 VNĐ', image: 'https://upload.wikimedia.org/wikipedia/en/6/6b/Harry_Potter_and_the_Philosopher%27s_Stone_Book_Cover.jpg' },
          { id: 2, name: 'Chúa Nhẫn - Hội Đồng Nhẫn', price: '300.000 VNĐ', image: 'https://upload.wikimedia.org/wikipedia/en/e/e9/First_Single_Volume_Edition_of_The_Lord_of_the_Rings.gif' },
          { id: 3, name: 'Đại Gia Gatsby', price: '150.000 VNĐ', image: 'https://upload.wikimedia.org/wikipedia/commons/7/7a/The_Great_Gatsby_Cover_1925_Retouched.jpg' },
        ];
        setMessages(prev => [...prev, { text: initialMessage, sender: 'bot', suggestions: productSuggestions, quickReplies: ['Gợi ý sách', 'Thanh toán'] }]);
        setOrderConfirmed(false);
        setCartItems([]);
        return;
      } else if (!lowerInput.includes('gợi ý') && !lowerInput.includes('sách') && !lowerInput.includes('giá') && !lowerInput.includes('bao nhiêu') && !lowerInput.includes('đổi') && !lowerInput.includes('trả') && !lowerInput.includes('ưu đãi') && !lowerInput.includes('khuyến mãi') && !lowerInput.includes('giao') && !lowerInput.includes('hàng') && !lowerInput.includes('khiếu nại') && !lowerInput.includes('lỗi') && !lowerInput.includes('trạng thái') && !lowerInput.includes('đơn hàng') && !lowerInput.includes('status') && lowerInput.trim().length > 0) {
        botResponse = 'Chúng tôi có sách siêu hay, cậu thử xem nhé! Chỉ từ 100k, cậu sẽ có những cuốn sách thú vị đấy!';
      } else {
        botResponse = getRandomResponse(predefinedResponses.offTopic);
      }

      setMessages(prev => [...prev, { text: botResponse, sender: 'bot' }]);
    }, 500);
  }, [inputMessage, getRandomResponse, orderConfirmed, messages]);

  const handleAddToCart = useCallback((product) => {
    if (cartItems.length >= 5) {
      setMessages(prev => [...prev, { text: 'Giỏ đầy (tối đa 5)! Thêm không nổi nữa nha!', sender: 'bot' }]);
      return;
    }
    setCartItems(prev => [...prev, product]);
    setMessages(prev => [...prev, { text: `Đã thêm ${product.name} vào giỏ nha!`, sender: 'bot' }]);
    setTimeout(() => {
      setMessages(prev => [...prev, { text: 'Chọn phương thức thanh toán nha!', sender: 'bot', payment: paymentOptions }]);
    }, 500);
  }, [cartItems.length]);

  const handlePaymentSelect = useCallback((method) => {
    setPaymentMethod(method);
    setShowInfoForm(true);
    setMessages(prev => [...prev, { text: `Cậu chọn ${method.name}! Điền thông tin nha:`, sender: 'bot', showInfoForm: true }]);
  }, []);

  const handleInfoSubmit = useCallback(() => {
    if (!customerInfo.name || !customerInfo.phone || !customerInfo.address) {
      setMessages(prev => [...prev, { text: 'Thiếu thông tin! Điền đầy đủ nha!', sender: 'bot' }]);
      return;
    }
    if (!/^\d{10}$/.test(customerInfo.phone)) {
      setMessages(prev => [...prev, { text: 'SĐT phải 10 số! Kiểm tra lại nha!', sender: 'bot' }]);
      return;
    }
    setLoading(true);
    setMessages(prev => [
      ...prev,
      { text: `Xác nhận: ${customerInfo.name}, ${customerInfo.phone}, ${customerInfo.address}. Đúng không?`, sender: 'bot', quickReplies: ['Đúng', 'Sai'] }
    ]);
    setLoading(false);
    setShowInfoForm(false); // Đóng form sau khi gửi
  }, [customerInfo]);

  const handleQuickReply = useCallback((reply) => {
    setMessages(prev => [...prev, { text: reply, sender: 'user' }]);
    setTimeout(() => {
      if (reply === 'Đúng') {
        const confirmation = getRandomResponse(predefinedResponses.orderConfirmation);
        setMessages(prev => [
          ...prev,
          { text: confirmation, sender: 'bot' }
        ]);
        setOrderConfirmed(true);
        setShowInfoForm(false);
        setCustomerInfo({ name: '', phone: '', address: '' });
        setPaymentMethod(null);
      } else if (reply === 'Sai') {
        setMessages(prev => [...prev, { text: 'Điền lại thông tin nha!', sender: 'bot', showInfoForm: true }]);
        setShowInfoForm(true);
      } else if (reply === 'Gợi ý sách') {
        setMessages(prev => [...prev, { text: getRandomResponse(predefinedResponses.suggestion), sender: 'bot', quickReplies: ['Thanh toán'] }]);
      } else if (reply === 'Thanh toán') {
        setMessages(prev => [...prev, { text: 'Chọn phương thức thanh toán nha!', sender: 'bot', payment: paymentOptions }]);
      }
    }, 500);
  }, [getRandomResponse]);

  const handleToggle = () => {
    setIsOpen(!isOpen);
    setIsMinimized(!isMinimized);
  };

  const handleClose = () => {
    setIsOpen(false);
    setIsMinimized(true);
  };

  const getDefaultSuggestions = () => [
    { id: 1, name: 'Harry Potter và Hòn Đá Phù Thủy', price: '200.000 VNĐ', image: 'https://upload.wikimedia.org/wikipedia/en/6/6b/Harry_Potter_and_the_Philosopher%27s_Stone_Book_Cover.jpg' },
    { id: 2, name: 'Chúa Nhẫn - Hội Đồng Nhẫn', price: '300.000 VNĐ', image: 'https://upload.wikimedia.org/wikipedia/en/e/e9/First_Single_Volume_Edition_of_The_Lord_of_the_Rings.gif' },
    { id: 3, name: 'Đại Gia Gatsby', price: '150.000 VNĐ', image: 'https://upload.wikimedia.org/wikipedia/commons/7/7a/The_Great_Gatsby_Cover_1925_Retouched.jpg' },
  ];

  if (isMinimized && !isOpen) {
    return <div className="chatbox-toggle" onClick={handleToggle}>📖 {cartItems.length > 0 && <span className="cart-badge">{cartItems.length}</span>}</div>;
  }

  if (!isOpen) return null;

  return (
    <div className="chatbox-container">
      <div className="chatbox-header">
        <h3>SÁCH HAY ONLINE</h3>
        <button onClick={handleClose} className="close-btn">×</button>
      </div>
      <div className="chatbox-messages">
        {messages.map((msg, index) => (
          <div key={index} className={`message ${msg.sender}`}>
            {msg.text}
            {msg.suggestions && (
              <div className="suggestions">
                {msg.suggestions.map(product => (
                  <div key={product.id} className="suggestion-item">
                      <img src={product.image} alt={product.name} />
                      <div className="suggestion-info">
                        <p className="book-name">{product.name}</p>
                        <span className="book-price">{product.price}</span>
                      </div>
                      <button onClick={() => handleAddToCart(product)}>Thêm</button>
                    </div>
                ))}
              </div>
            )}
            {msg.quickReplies && (
              <div className="quick-replies">
                {msg.quickReplies.map((reply, i) => (
                  <button key={i} onClick={() => handleQuickReply(reply)} className="quick-reply-btn">
                    {reply}
                  </button>
                ))}
              </div>
            )}
            {msg.payment && (
              <div className="payment-options">
                {msg.payment.map(option => (
                  <button key={option.id} onClick={() => handlePaymentSelect(option)} className="payment-btn">
                    {option.name}
                  </button>
                ))}
                <div className="payment-actions">
                  <button onClick={() => handleQuickReply('Quay lại')} className="back-btn">Quay lại</button>
                </div>
              </div>
            )}
            {msg.showInfoForm && (
              <div className="info-input">
                <input
                  placeholder="Họ tên"
                  value={customerInfo.name}
                  onChange={(e) => setCustomerInfo(prev => ({ ...prev, name: e.target.value }))}
                />
                <input
                  placeholder="SĐT"
                  value={customerInfo.phone}
                  onChange={(e) => setCustomerInfo(prev => ({ ...prev, phone: e.target.value }))}
                />
                <input
                  placeholder="Địa chỉ"
                  value={customerInfo.address}
                  onChange={(e) => setCustomerInfo(prev => ({ ...prev, address: e.target.value }))}
                />
                <button onClick={handleInfoSubmit} disabled={loading}>
                  {loading ? 'Đang gửi...' : 'Gửi'}
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
      <div className="chatbox-input">
        <input
          type="text"
          value={inputMessage}
          onChange={(e) => setInputMessage(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
          placeholder="Hỏi về sách, giá..."
        />
        <button onClick={handleSendMessage}>Gửi</button>
      </div>
    </div>
  );
};

export default Chatbox;