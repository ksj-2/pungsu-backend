// api/proxy.js

export default async function handler(request, response) {
  // 1. 웹사이트에서 보낸 '주소' 정보를 꺼냅니다.
  const { address, keyword, lat, lng, radius } = request.query;

  // 2. Vercel에 숨겨둔 나의 비밀 카카오 API 키를 가져옵니다.
  const KAKAO_API_KEY = process.env.KAKAO_API_KEY;

  if (!KAKAO_API_KEY) {
    return response.status(500).json({ error: 'API 키가 설정되지 않았습니다.' });
  }

  let targetUrl;

  // 3. 어떤 종류의 요청인지 판단해서 카카오에 보낼 URL을 만듭니다.
  if (address) {
    // 주소 -> 좌표 변환 요청
    targetUrl = `https://dapi.kakao.com/v2/local/search/address.json?query=${encodeURIComponent(address)}`;
  } else if (keyword && lat && lng && radius) {
    // 키워드(주변 시설) 검색 요청
    targetUrl = `https://dapi.kakao.com/v2/local/search/keyword.json?query=${encodeURIComponent(keyword)}&y=${lat}&x=${lng}&radius=${radius}`;
  } else {
    return response.status(400).json({ error: '잘못된 요청입니다. 주소 또는 키워드 검색 정보가 필요합니다.' });
  }

  try {
    // 4. 이 키를 가지고 진짜 카카오 서버에 데이터를 요청합니다.
    const kakaoResponse = await fetch(targetUrl, {
      headers: {
        Authorization: `KakaoAK ${KAKAO_API_KEY}`,
      },
    });
    
    const data = await kakaoResponse.json();

    // 5. 카카오에서 받은 결과를 웹사이트에 다시 전달해줍니다.
    // CORS 헤더 추가: 다른 도메인(GitHub Pages)에서 내 Vercel 서버로 요청할 수 있게 허용
    response.setHeader('Access-Control-Allow-Origin', '*');
    response.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    response.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    
    return response.status(200).json(data);

  } catch (error) {
    return response.status(500).json({ error: '카카오 API 요청 중 서버 오류 발생' });
  }
}
