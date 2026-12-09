/* EkonLab — Data Fenomena Berbasis Simulasi (Mikro Pasar → Makro Kota & Negara) */
window.EKON_PHENOMENA = {
  beras: {
    id: 'beras',
    num: '01',
    accent: 'mint',
    title: 'Panen Beras Menurun',
    shortTitle: 'Pasar Beras',
    microBadge: 'MIKRO · PENAWARAN (STOK & PRODUKSI)',
    macroBadge: 'MAKRO · INFLASI PANGAN & IHK NASIONAL',
    summary: 'Kemarau panjang menurunkan hasil panen gabah. Amati dampaknya dari satu kios pasar hingga inflasi kota dan negara.',
    unitName: 'karung',
    priceUnit: '/kg',
    priceFactor: 700, // P=20 -> Rp 14.000/kg
    baseP: 20,
    baseQ: 60,
    suggestSupply: -12,
    suggestDemand: 0,
    supplyTerm: {
      academic: 'Penawaran (S)',
      everyday: 'Stok / Suplai / Produksi Beras',
      shortEveryday: 'Stok & Produksi',
      lowHint: 'Panen menyusut, karung berkurang',
      highHint: 'Panen raya, karung melimpah'
    },
    demandTerm: {
      academic: 'Permintaan (D)',
      everyday: 'Minat Beli / Pembeli Pasar',
      shortEveryday: 'Minat Beli',
      lowHint: 'Pembeli beralih / hemat',
      highHint: 'Antrean pembeli melonjak'
    },
    story: {
      location: 'Kios Beras Makmur · Pasar Rakyat',
      triggerBadge: 'DATA PEMICU: Produksi & Stok Beras Turun (-20%)',
      headline: 'Pasokan gabah dari petani menyusut drastis akibat kemarau.',
      body: 'Biasanya Kios Beras Makmur menjual 60 karung per hari di harga Rp 14.000/kg. Pekan ini kiriman dari penggilingan berkurang drastis sehingga tumpukan karung di kios menyusut, sementara warga yang butuh beras setiap hari tetap sama banyaknya.',
      fixedNote: 'Asumsi 1 data berubah: hanya stok/produksi beras yang berkurang, minat beli warga sementara tetap.'
    },
    predictions: [
      {
        id: 'p_price',
        dataTag: '1 DATA BERUBAH · Stok / Produksi Beras Turun',
        question: 'Saat stok beras di kios berkurang drastis sementara jumlah pembeli tetap, apa yang akan terjadi pada papan harga beras?',
        options: ['Naik', 'Turun', 'Tetap'],
        answer: 'Naik',
        explain: 'Stok yang tersedia lebih sedikit daripada kebutuhan pembeli pada harga lama (terjadi kelangkaan), sehingga harga terdorong naik menuju keseimbangan baru.',
        check: (eq, st) => st.supplyShock < 0 && st.demandShock === 0 ? (eq.p > 20 ? 'Naik' : 'Tetap') : null
      },
      {
        id: 'p_qty',
        dataTag: '1 DATA BERUBAH · Stok / Produksi Beras Turun',
        question: 'Dengan karung yang menipis dan harga yang berubah tersebut, bagaimana jumlah beras yang terjual (volume transaksi) di pasar?',
        options: ['Menurun', 'Meningkat', 'Tetap'],
        answer: 'Menurun',
        explain: 'Selain stok memang berkurang, harga yang lebih tinggi membuat sebagian pembeli mengurangi takaran belanjanya, sehingga jumlah transaksi turun.',
        check: (eq, st) => st.supplyShock < 0 && st.demandShock === 0 ? (eq.q < 60 ? 'Menurun' : 'Tetap') : null
      },
      {
        id: 'p_shift',
        dataTag: '1 DATA BERUBAH · Dampak ke Grafik Kurva',
        question: 'Pada grafik simulasi, ke arah mana kurva Penawaran (Stok / Suplai) akan bergeser saat hasil panen berkurang?',
        options: ['Bergeser ke Kiri', 'Bergeser ke Kanan', 'Tidak Bergeser'],
        answer: 'Bergeser ke Kiri',
        explain: 'Pada setiap tingkat harga, jumlah beras yang sanggup disediakan penjual kini lebih sedikit — secara grafis kurva Penawaran bergeser ke kiri.',
        check: (eq, st) => st.supplyShock < 0 ? 'Bergeser ke Kiri' : null
      },
      {
        id: 'p_alt',
        dataTag: '1 DATA LAIN · Jika Minat Beli (Permintaan) Melonjak',
        question: 'Sekarang bayangkan skenario lain: stok beras normal, tetapi menjelang hari raya minat beli warga melonjak. Harga beras akan...',
        options: ['Naik', 'Turun', 'Tetap'],
        answer: 'Naik',
        explain: 'Lonjakan minat beli menggeser kurva Permintaan ke kanan. Tanpa tambahan stok, persaingan pembeli mendorong harga naik.',
        check: (eq, st) => st.demandShock > 0 && st.supplyShock === 0 ? 'Naik' : null
      }
    ],
    scenarios: [
      {
        id: 'panen_turun',
        label: 'Kemarau (Stok -12)',
        supply: -12,
        demand: 0,
        quizPrompt: 'Stok / produksi beras turun tajam sementara pembeli tetap. Bagaimana harga keseimbangan?',
        quizOptions: ['Naik', 'Turun', 'Tetap'],
        quizAnswer: 'Naik',
        quizExplain: 'Stok berkurang menggeser Penawaran ke kiri sehingga harga naik dari Rp 14.000 menjadi Rp 16.100/kg.'
      },
      {
        id: 'panen_raya',
        label: 'Panen Raya (Stok +14)',
        supply: 14,
        demand: 0,
        quizPrompt: 'Panen raya membuat pasokan beras membanjiri pasar sementara pembeli tetap. Harga beras akan...',
        quizOptions: ['Naik', 'Turun', 'Tetap'],
        quizAnswer: 'Turun',
        quizExplain: 'Stok melimpah menggeser Penawaran ke kanan. Terjadi kelebihan stok di harga lama sehingga harga turun ke Rp 11.550/kg dan volume terjual naik.'
      },
      {
        id: 'ramadhan',
        label: 'Jelang Hari Raya (Minat Beli +14)',
        supply: 0,
        demand: 14,
        quizPrompt: 'Menjelang hari raya, minat beli warga melonjak sementara stok di gudang belum ditambah. Jumlah beras terjual & harga akan...',
        quizOptions: ['Harga naik & jumlah naik', 'Harga turun & jumlah turun', 'Harga naik & jumlah turun'],
        quizAnswer: 'Harga naik & jumlah naik',
        quizExplain: 'Permintaan bergeser ke kanan sehingga baik harga keseimbangan maupun jumlah transaksi sama-sama meningkat.'
      },
      {
        id: 'substitusi',
        label: 'Warga Beralih Pangan (Minat Beli -12)',
        supply: 0,
        demand: -12,
        quizPrompt: 'Sebagian pembeli beralih ke jagung/singkong sehingga minat beli beras turun. Apa yang terjadi pada harga beras?',
        quizOptions: ['Naik', 'Turun', 'Tetap'],
        quizAnswer: 'Turun',
        quizExplain: 'Permintaan bergeser ke kiri sehingga pada harga lama terjadi kelebihan stok, menekan harga turun.'
      }
    ],
    microMastery: [
      {
        q: 'Mengapa pada harga awal Rp 14.000/kg muncul tekanan kenaikan harga saat stok beras berkurang?',
        choices: [
          'Jumlah yang ingin dibeli warga melebihi stok yang tersedia di kios (kelangkaan)',
          'Penjual menurunkan produksi karena harga sudah terlalu tinggi',
          'Kurva permintaan otomatis menghilang dari pasar'
        ],
        answer: 0,
        why: 'Pada harga lama (P₀), stok yang ditawarkan jauh di bawah minat beli (excess demand/kelangkaan). Persaingan pembeli mendorong harga naik hingga titik keseimbangan baru.'
      },
      {
        q: 'Gagal panen mengubah stok beras di setiap tingkat harga. Di dalam kurva, kejadian ini disebut...',
        choices: [
          'Pergerakan titik sepanjang kurva penawaran',
          'Pergeseran kurva penawaran (Stok/Suplai) ke kiri',
          'Pergeseran kurva permintaan ke kanan'
        ],
        answer: 1,
        why: 'Karena pemicunya adalah faktor non-harga (cuaca/produksi), seluruh kurva Penawaran bergeser ke kiri, bukan sekadar bergerak sepanjang kurva.'
      }
    ],
    macro: {
      title: 'Dari Kios Beras ke Inflasi Pangan Kota & Negara',
      subtitle: 'Saat gagal panen terjadi serentak di sentra produksi, kenaikan harga di satu kios pasar menjalar menjadi tekanan IHK kota, menggerus daya beli masyarakat, dan memicu intervensi kebijakan nasional.',
      bridgePoints: [
        { level: 'SKALA PASAR (MIKRO)', text: 'Kios beras kekurangan karung → harga beras eceran naik +15% dan volume jual turun.' },
        { level: 'SKALA KOTA', text: 'Beras memiliki bobot besar dalam keranjang belanja rumah tangga → Indeks Harga Konsumen (IHK) kota melonjak, pengeluaran makan warga menyedot anggaran sektor lain.' },
        { level: 'SKALA NEGARA (MAKRO)', text: 'Inflasi pangan (Volatile Food) mengangkat inflasi nasional, kurva Penawaran Agregat (SRAS) bergeser ke kiri (stagflasi ringan), sehingga pemerintah & bank sentral merespons lewat Operasi Pasar, cadangan pangan, dan stabilisasi moneter.' }
      ],
      triggerBadge: 'ESKALASI MAKRO: Gagal Panen Serentak di 12 Provinsi Sentra Padi',
      predictions: [
        {
          id: 'm_cpi',
          dataTag: '1 DATA MAKRO · Harga Beras Naik Serentak di Seluruh Kota',
          question: 'Karena beras adalah kebutuhan pokok dengan bobot besar di keranjang belanja warga, apa dampaknya terhadap Indeks Harga Konsumen (IHK) & Inflasi Nasional?',
          options: ['IHK & Inflasi Naik', 'IHK & Inflasi Turun', 'Tidak Berpengaruh'],
          answer: 'IHK & Inflasi Naik',
          explain: 'Kenaikan harga pangan pokok secara luas langsung mengerek komponen inflasi bergejolak (volatile food), mendorong IHK nasional naik.'
        },
        {
          id: 'm_purchasing',
          dataTag: '1 DATA MAKRO · Inflasi Pangan Meningkat, Upah Tetap',
          question: 'Jika inflasi pangan naik sementara gaji/upah pekerja kota belum naik, apa dampaknya pada Daya Beli Riil & konsumsi barang lain?',
          options: ['Daya Beli Tertekan / Menurun', 'Daya Beli Meningkat Pesat', 'Tetap Sama'],
          answer: 'Daya Beli Tertekan / Menurun',
          explain: 'Porsi pendapatan rumah tangga tersedot untuk membeli pangan pokok yang lebih mahal, sehingga belanja riil ke sektor lain dan PDB Riil ikut tertekan.'
        },
        {
          id: 'm_policy',
          dataTag: '1 DATA KEBIJAKAN · Operasi Pasar & Stabilisasi Cadangan Pangan',
          question: 'Jika negara menggelontorkan cadangan beras nasional & subsidi distribusi (Operasi Pasar), ke arah mana kurva Penawaran Agregat (SRAS) bergerak kembali?',
          options: ['Bergeser ke Kanan (Harga Mereda)', 'Bergeser makin ke Kiri', 'Tidak Memengaruhi Kurva'],
          answer: 'Bergeser ke Kanan (Harga Mereda)',
          explain: 'Tambahan pasokan pangan dan subsidi distribusi menurunkan tekanan biaya pasokan nasional, mendorong SRAS kembali ke kanan sehingga inflasi mereda.'
        }
      ],
      defaultShock: -14,
      defaultPolicy: 0,
      shockTerm: {
        academic: 'Guncangan Penawaran Agregat (SRAS)',
        everyday: 'Gangguan Panen & Pasokan Pangan Nasional',
        min: -20,
        max: 12
      },
      policyTerm: {
        academic: 'Intervensi Stabilisasi Makro',
        everyday: 'Operasi Pasar, Cadangan Beras & Subsidi Distribusi',
        min: 0,
        max: 20
      },
      modelType: 'sras_shock',
      baseCPI: 115.0,
      baseInflation: 2.8,
      baseGDP: 5400, // Triliun Rp
      potentialGDP: 5400,
      scenarios: [
        { id: 'shock_only', label: 'Gagal Panen Nasional (Tanpa Intervensi)', shock: -14, policy: 0 },
        { id: 'mild_op', label: 'Operasi Pasar Terbatas', shock: -14, policy: 8 },
        { id: 'full_stab', label: 'Stabilisasi Penuh + Cadangan Pangan', shock: -14, policy: 15 },
        { id: 'surplus_nat', label: 'Swasembada & Panen Raya Nasional', shock: 10, policy: 4 }
      ],
      mastery: [
        {
          q: 'Dalam kurva makro AD–AS, gagal panen pangan berskala nasional menggeser SRAS ke kiri. Fenomena harga umum naik bersamaan dengan PDB riil melambat ini disebut...',
          choices: ['Stagflasi ringan (cost/supply-shock inflation)', 'Deflasi ekspansif', 'Booming konsumsi'],
          answer: 0,
          why: 'Pergeseran SRAS ke kiri menaikkan tingkat harga umum (inflasi) sekaligus menurunkan output riil (stagnasi) — ciri khas guncangan penawaran negatif.'
        },
        {
          q: 'Mengapa kebijakan sisi pasokan (operasi pasar, cadangan pangan, kelancaran distribusi) sangat penting dibanding hanya menaikkan suku bunga saat inflasi berasal dari panen beras?',
          choices: [
            'Karena akar masalahnya adalah kekurangan pasokan fisik, bukan kelebihan belanja warga',
            'Karena suku bunga tidak pernah memengaruhi ekonomi sama sekali',
            'Karena operasi pasar menghapus kebutuhan beras masyarakat'
          ],
          answer: 0,
          why: 'Menaikkan suku bunga menekan Permintaan Agregat (AD) dan makin memperlambat PDB, sedangkan stabilisasi pasokan langsung memperbaiki pergeseran SRAS.'
        }
      ]
    }
  },

  kopi: {
    id: 'kopi',
    num: '02',
    accent: 'yellow',
    title: 'Demam Kopi Kekinian',
    shortTitle: 'Kedai Kopi',
    microBadge: 'MIKRO · PERMINTAAN (MINAT BELI)',
    macroBadge: 'MAKRO · KONSUMSI AGREGAT & PERTUMBUHAN PDB',
    summary: 'Tren gaya hidup dan media sosial membuat antrean kedai kopi membludak. Telusuri rambatannya hingga pertumbuhan UMKM kota & PDB nasional.',
    unitName: 'cup',
    priceUnit: '/cup',
    priceFactor: 1000, // P=20 -> Rp 20.000/cup
    baseP: 20,
    baseQ: 60,
    suggestSupply: 0,
    suggestDemand: 14,
    supplyTerm: {
      academic: 'Penawaran (S)',
      everyday: 'Stok Biji / Kapasitas Produksi Kedai',
      shortEveryday: 'Kapasitas Seduh',
      lowHint: 'Biji kopi langka / mesin terbatas',
      highHint: 'Kedai baru & kapasitas mesin bertambah'
    },
    demandTerm: {
      academic: 'Permintaan (D)',
      everyday: 'Minat Beli / Antrean Pengunjung',
      shortEveryday: 'Minat Beli',
      lowHint: 'Tren mereda, pengunjung sepi',
      highHint: 'Viral! Antrean pengunjung membludak'
    },
    story: {
      location: 'Kedai Kopi Nusantara · Sudut Kota',
      triggerBadge: 'DATA PEMICU: Minat Beli & Antrean Pengunjung Naik (+23%)',
      headline: 'Minuman kopi susu kekinian viral di kalangan mahasiswa dan pekerja.',
      body: 'Biasanya kedai menjual 60 cup per hari di harga Rp 20.000/cup. Setelah tren kerja di kafe dan konten ulasan viral, jumlah pengunjung yang mengantre melonjak tajam, sementara mesin espresso dan stok biji kopi harian masih sama.',
      fixedNote: 'Asumsi 1 data berubah: hanya minat beli pengunjung yang melonjak, kapasitas produksi kedai sementara tetap.'
    },
    predictions: [
      {
        id: 'p_price',
        dataTag: '1 DATA BERUBAH · Minat Beli / Antrean Pengunjung Naik',
        question: 'Jika antrean pembeli melonjak tajam sementara kapasitas seduh kedai masih tetap, bagaimana perubahan harga keseimbangan kopi?',
        options: ['Naik', 'Turun', 'Tetap'],
        answer: 'Naik',
        explain: 'Lonjakan minat beli melebihi kapasitas awal di harga Rp 20.000, sehingga kedai memiliki ruang menaikkan harga menuju keseimbangan baru.',
        check: (eq, st) => st.demandShock > 0 && st.supplyShock === 0 ? (eq.p > 20 ? 'Naik' : 'Tetap') : null
      },
      {
        id: 'p_qty',
        dataTag: '1 DATA BERUBAH · Minat Beli / Antrean Pengunjung Naik',
        question: 'Berbeda dengan kasus gagal panen beras, saat minat beli kopi naik (penawaran tetap), apa yang terjadi pada jumlah cup yang terjual?',
        options: ['Meningkat', 'Menurun', 'Tetap'],
        answer: 'Meningkat',
        explain: 'Harga yang lebih menarik mendorong kedai memaksimalkan produksi/jam lembur barista sehingga volume penjualan justru meningkat.',
        check: (eq, st) => st.demandShock > 0 && st.supplyShock === 0 ? (eq.q > 60 ? 'Meningkat' : 'Tetap') : null
      },
      {
        id: 'p_shift',
        dataTag: '1 DATA BERUBAH · Dampak ke Grafik Kurva',
        question: 'Pada grafik simulasi, ke arah mana kurva Permintaan (Minat Beli) bergeser akibat tren viral ini?',
        options: ['Bergeser ke Kanan', 'Bergeser ke Kiri', 'Tidak Bergeser'],
        answer: 'Bergeser ke Kanan',
        explain: 'Pada setiap tingkat harga, jumlah orang yang mau membeli kopi kini lebih banyak — kurva Permintaan bergeser ke kanan.',
        check: (eq, st) => st.demandShock > 0 ? 'Bergeser ke Kanan' : null
      },
      {
        id: 'p_alt',
        dataTag: '1 DATA LAIN · Jika Kedai Baru Bermunculan (Penawaran Naik)',
        question: 'Jika beberapa bulan kemudian banyak kedai kopi pesaing buka di jalan yang sama (stok/kapasitas pasar naik), harga kopi cenderung...',
        options: ['Turun', 'Naik', 'Tetap'],
        answer: 'Turun',
        explain: 'Masuknya banyak kedai baru menggeser kurva Penawaran ke kanan, sehingga persaingan menurunkan harga kembali dan memperbanyak total cup terjual.',
        check: (eq, st) => st.supplyShock > 0 && st.demandShock === 0 ? 'Turun' : null
      }
    ],
    scenarios: [
      {
        id: 'viral_kopi',
        label: 'Tren Viral (Minat Beli +14)',
        supply: 0,
        demand: 14,
        quizPrompt: 'Minat beli kopi melonjak sementara stok & kapasitas kedai tetap. Apa dampaknya pada harga dan jumlah terjual?',
        quizOptions: ['Harga naik & jumlah naik', 'Harga naik & jumlah turun', 'Harga turun & jumlah naik'],
        quizAnswer: 'Harga naik & jumlah naik',
        quizExplain: 'Permintaan bergeser ke kanan: harga naik ke Rp 23.500/cup dan penjualan naik ke 67 cup.'
      },
      {
        id: 'kedai_baru',
        label: 'Banyak Pesaing Baru (Kapasitas +14)',
        supply: 14,
        demand: 0,
        quizPrompt: 'Banyak kedai kopi baru dibuka sehingga suplai meningkat sementara pembeli tetap. Harga kopi akan...',
        quizOptions: ['Turun', 'Naik', 'Tetap'],
        quizAnswer: 'Turun',
        quizExplain: 'Kurva Penawaran bergeser ke kanan, menurunkan harga ke Rp 16.500/cup dan memperluas volume terjual.'
      },
      {
        id: 'tren_sepi',
        label: 'Tren Beralih ke Matcha (Minat Beli -14)',
        supply: 0,
        demand: -14,
        quizPrompt: 'Jika pelanggan beralih ke minuman lain sehingga minat beli kopi turun, harga dan jumlah cup terjual akan...',
        quizOptions: ['Keduanya turun', 'Keduanya naik', 'Tetap sama'],
        quizAnswer: 'Keduanya turun',
        quizExplain: 'Pergeseran Permintaan ke kiri menurunkan harga maupun volume transaksi kedai.'
      },
      {
        id: 'ekspansi_ganda',
        label: 'Viral + Ekspansi Mesin (+14 / +14)',
        supply: 14,
        demand: 14,
        quizPrompt: 'Minat beli naik besar DAN kapasitas produksi kedai juga ditambah seimbang. Apa yang terjadi pada harga?',
        quizOptions: ['Relatif stabil, jumlah melonjak', 'Harga turun drastis', 'Jumlah terjual turun'],
        quizAnswer: 'Relatif stabil, jumlah melonjak',
        quizExplain: 'Saat Penawaran dan Permintaan bergeser ke kanan secara seimbang, harga tetap stabil di Rp 20.000 namun jumlah terjual melonjak ke 74 cup!'
      }
    ],
    microMastery: [
      {
        q: 'Apa perbedaan utama dampak kenaikan Permintaan (kasus Kopi) dibanding penurunan Penawaran (kasus Beras) terhadap jumlah transaksi (Q*)?',
        choices: [
          'Kenaikan permintaan menaikkan Q*, sedangkan penurunan penawaran menurunkan Q*',
          'Keduanya selalu menurunkan jumlah transaksi',
          'Keduanya selalu menurunkan harga'
        ],
        answer: 0,
        why: 'Meski keduanya menaikkan harga, kenaikan permintaan memperluas volume transaksi (ekspansi pasar), sedangkan penurunan penawaran menciutkan volume transaksi.'
      },
      {
        q: 'Saat harga kopi naik karena antrean membludak, mengapa kedai mau memproduksi lebih banyak cup meskipun kurva penawaran tidak bergeser?',
        choices: [
          'Karena harga yang lebih tinggi menggerakkan titik ke atas sepanjang kurva penawaran',
          'Karena permintaan turun',
          'Karena biaya biji kopi otomatis jadi nol'
        ],
        answer: 0,
        why: 'Harga yang lebih tinggi memberi insentif margin lebih besar bagi produsen untuk memaksimalkan kapasitas yang ada — ini adalah pergerakan sepanjang kurva penawaran.'
      }
    ],
    macro: {
      title: 'Dari Kedai Kopi ke Konsumsi Agregat, Multiplier & PDB Negara',
      subtitle: 'Ledakan tren kopi bukan fenomena satu kedai: ratusan UMKM kopi tumbuh di berbagai kota, menyerap tenaga kerja barista, petani kopi daerah, peternak susu, dan logistik — menggerakkan PDB kota hingga nasional.',
      bridgePoints: [
        { level: 'SKALA KEDAI (MIKRO)', text: 'Antrean pengunjung meningkat → omzet kedai naik, mendorong penambahan barista & pembelian biji kopi.' },
        { level: 'SKALA KOTA', text: 'Ratusan kedai & UMKM pendukung tumbuh → belanja Konsumsi (C) dan Investasi usaha (I) kota meningkat, pengangguran muda menurun.' },
        { level: 'SKALA NEGARA (MAKRO)', text: 'Belanja menyebar lewat Efek Pengganda (Multiplier) ke petani kopi Nusantara dan industri kemasan → Permintaan Agregat (AD) bergeser ke kanan mengangkat PDB Riil, namun bila melampaui kapasitas jangka panjang (LRAS) memicu inflasi tarikan permintaan (overheating).' }
      ],
      triggerBadge: 'ESKALASI MAKRO: Boom Konsumsi & Investasi UMKM Jasa F&B Nasional',
      predictions: [
        {
          id: 'm_ad',
          dataTag: '1 DATA MAKRO · Konsumsi (C) & Investasi UMKM (I) Naik Serentak',
          question: 'Jika belanja rumah tangga dan investasi kedai baru meluas di puluhan kota, ke arah mana kurva Permintaan Agregat (AD / Total Belanja Nasional) bergeser?',
          options: ['Bergeser ke Kanan', 'Bergeser ke Kiri', 'Tidak Bergeser'],
          answer: 'Bergeser ke Kanan',
          explain: 'Konsumsi (C) dan Investasi (I) adalah komponen utama AD (Y = C + I + G + NX). Peningkatan keduanya menggeser kurva AD ke kanan.'
        },
        {
          id: 'm_mult',
          dataTag: '1 DATA MAKRO · Efek Pengganda (Multiplier Effect)',
          question: 'Uang belanja kopi mengalir ke gaji barista, petani kopi, dan pemasok susu yang lalu dibelanjakan lagi. Kenaikan total PDB Riil dibanding belanja awal cenderung...',
          options: ['Lebih Besar (Efek Pengganda)', 'Lebih Kecil dari Nol', 'Tidak Berubah'],
          answer: 'Lebih Besar (Efek Pengganda)',
          explain: 'Setiap rupiah pengeluaran menjadi pendapatan pihak lain yang sebagian besar dibelanjakan kembali, menciptakan efek pengganda (multiplier) pada PDB.'
        },
        {
          id: 'm_overheat',
          dataTag: '1 DATA RISIKO · AD Melampaui Kapasitas Produksi (LRAS)',
          question: 'Jika ekspansi belanja terus dipacu tanpa peningkatan kapasitas produksi petani & tenaga kerja, risiko makro apa yang muncul di tingkat negara?',
          options: ['Inflasi Tarikan Permintaan (Overheating)', 'Deflasi Berkepanjangan', 'Penurunan Harga Umum'],
          answer: 'Inflasi Tarikan Permintaan (Overheating)',
          explain: 'Saat output melebihi kapasitas potensial (LRAS), perebutan bahan baku dan tenaga kerja menaikkan harga umum — disebut demand-pull inflation.'
        }
      ],
      defaultShock: 14,
      defaultPolicy: 4,
      shockTerm: {
        academic: 'Ekspansi Permintaan Agregat (AD)',
        everyday: 'Lonjakan Konsumsi Masyarakat & Investasi UMKM',
        min: -15,
        max: 20
      },
      policyTerm: {
        academic: 'Penguatan Kapasitas Produksi (SRAS/LRAS)',
        everyday: 'Produktivitas Petani, Teknologi & Pelatihan SDM',
        min: 0,
        max: 18
      },
      modelType: 'ad_shock',
      baseCPI: 115.0,
      baseInflation: 2.8,
      baseGDP: 5400,
      potentialGDP: 5400,
      scenarios: [
        { id: 'boom_ad', label: 'Boom Konsumsi Kota (AD +14)', shock: 14, policy: 0 },
        { id: 'balanced_growth', label: 'Boom + Produktivitas Petani (AD +14, AS +12)', shock: 14, policy: 12 },
        { id: 'overheat', label: 'Ekspansi Berlebih / Overheating (AD +20)', shock: 20, policy: 0 },
        { id: 'slowdown', label: 'Lesunya Daya Beli Kota (AD -12)', shock: -12, policy: 0 }
      ],
      mastery: [
        {
          q: 'Dalam rumus PDB pengeluaran Y = C + I + G + (X − M), booming kedai kopi dan belanja konsumen paling langsung mendorong komponen...',
          choices: ['Konsumsi Rumah Tangga (C) dan Investasi Usaha (I)', 'Hanya Belanja Pemerintah (G)', 'Hanya Impor (M)'],
          answer: 0,
          why: 'Belanja pelanggan masuk ke Konsumsi (C), sedangkan pembelian mesin espresso dan pembukaan gerai baru masuk ke Investasi (I).'
        },
        {
          q: 'Bagaimana agar pertumbuhan ekonomi akibat lonjakan konsumsi tidak memicu inflasi tinggi (overheating)?',
          choices: [
            'Meningkatkan kapasitas produksi, efisiensi rantai pasok, dan produktivitas (menggeser AS/LRAS ke kanan)',
            'Melarang masyarakat membeli produk lokal',
            'Menutup seluruh perkebunan kopi'
          ],
          answer: 0,
          why: 'Ekspansi kapasitas produksi (sisi penawaran) memungkinkan PDB Riil tumbuh lebih tinggi sambil menjaga tingkat harga tetap stabil.'
        }
      ]
    }
  },

  bbm: {
    id: 'bbm',
    num: '03',
    accent: 'blue',
    title: 'Biaya BBM & Distribusi Naik',
    shortTitle: 'Distribusi & Kios Pangan',
    microBadge: 'MIKRO · BIAYA PRODUKSI & DISTRIBUSI',
    macroBadge: 'MAKRO · COST-PUSH INFLATION & KEBIJAKAN',
    summary: 'Ongkos angkut truk logistik melonjak karena kenaikan BBM. Lihat bagaimana biaya distribusi memengaruhi toko pasar hingga inflasi nasional.',
    unitName: 'peti',
    priceUnit: '/paket',
    priceFactor: 2000, // P=20 -> Rp 40.000/paket
    baseP: 20,
    baseQ: 60,
    suggestSupply: -14,
    suggestDemand: 0,
    supplyTerm: {
      academic: 'Penawaran (S)',
      everyday: 'Suplai Distribusi / Stok Barang Masuk',
      shortEveryday: 'Suplai Distribusi',
      lowHint: 'Ongkos angkut mahal, pengiriman dikurangi',
      highHint: 'Logistik lancar & murah, stok melimpah'
    },
    demandTerm: {
      academic: 'Permintaan (D)',
      everyday: 'Kebutuhan Belanja / Minat Beli Warga',
      shortEveryday: 'Kebutuhan Belanja',
      lowHint: 'Warga menahan belanja',
      highHint: 'Belanja bahan pokok meningkat'
    },
    story: {
      location: 'Kios Pangan & Jalur Distribusi Kota',
      triggerBadge: 'DATA PEMICU: Ongkos Angkut BBM Naik → Suplai Barang Turun (-23%)',
      headline: 'Tarif truk logistik melonjak sehingga pengiriman bahan pokok berkurang.',
      body: 'Untuk mendatangkan peti sayur dan bahan pokok dari luar kota ke kios, distributor kini membayar biaya bahan bakar jauh lebih mahal. Banyak truk mengurangi frekuensi perjalanan, sehingga stok peti di kios menyusut sementara kebutuhan warga tetap.',
      fixedNote: 'Asumsi 1 data berubah: kenaikan biaya distribusi menekan suplai barang ke toko, sementara kebutuhan belanja warga tetap.'
    },
    predictions: [
      {
        id: 'p_price',
        dataTag: '1 DATA BERUBAH · Biaya Angkut Naik (Suplai Distribusi Turun)',
        question: 'Ketika biaya distribusi naik dan kiriman barang ke kios berkurang, apa yang terjadi pada harga paket bahan pokok di toko?',
        options: ['Naik', 'Turun', 'Tetap'],
        answer: 'Naik',
        explain: 'Biaya distribusi yang lebih mahal membuat penjual hanya bersedia memasok jumlah yang sama pada harga lebih tinggi — harga keseimbangan naik.',
        check: (eq, st) => st.supplyShock < 0 && st.demandShock === 0 ? (eq.p > 20 ? 'Naik' : 'Tetap') : null
      },
      {
        id: 'p_qty',
        dataTag: '1 DATA BERUBAH · Biaya Angkut Naik (Suplai Distribusi Turun)',
        question: 'Akibat ongkos kirim mahal dan harga paket naik, bagaimana jumlah peti barang yang terjual di kios?',
        options: ['Menurun', 'Meningkat', 'Tetap'],
        answer: 'Menurun',
        explain: 'Pengiriman berkurang dan sebagian konsumen memangkas belanja karena harga mahal, sehingga volume transaksi menurun.',
        check: (eq, st) => st.supplyShock < 0 && st.demandShock === 0 ? (eq.q < 60 ? 'Menurun' : 'Tetap') : null
      },
      {
        id: 'p_shift',
        dataTag: '1 DATA BERUBAH · Dampak ke Grafik Kurva',
        question: 'Kenaikan biaya bahan bakar (biaya produksi/distribusi) menggeser kurva yang mana?',
        options: ['Kurva Penawaran ke Kiri', 'Kurva Permintaan ke Kanan', 'Kurva Penawaran ke Kanan'],
        answer: 'Kurva Penawaran ke Kiri',
        explain: 'Biaya input/distribusi adalah faktor utama penentu Penawaran. Kenaikan biaya menggeser kurva Penawaran ke kiri (ke atas).',
        check: (eq, st) => st.supplyShock < 0 ? 'Kurva Penawaran ke Kiri' : null
      },
      {
        id: 'p_alt',
        dataTag: '1 DATA LAIN · Jika Jalur Tol / Logistik Diperbaiki (Suplai Naik)',
        question: 'Sebaliknya, jika jalur distribusi dipermudah dan ongkos truk turun drastis, harga bahan pokok di toko akan...',
        options: ['Turun', 'Naik', 'Tetap'],
        answer: 'Turun',
        explain: 'Efisiensi logistik menurunkan biaya pasokan, menggeser kurva Penawaran ke kanan sehingga harga turun dan stok barang bertambah.',
        check: (eq, st) => st.supplyShock > 0 && st.demandShock === 0 ? 'Turun' : null
      }
    ],
    scenarios: [
      {
        id: 'bbm_naik',
        label: 'BBM & Ongkos Truk Naik (Suplai -14)',
        supply: -14,
        demand: 0,
        quizPrompt: 'Biaya distribusi naik tajam menekan suplai barang ke kios. Harga paket pangan akan...',
        quizOptions: ['Naik', 'Turun', 'Tetap'],
        quizAnswer: 'Naik',
        quizExplain: 'Penawaran bergeser ke kiri: harga melonjak dari Rp 40.000 menjadi Rp 47.000/paket dan volume turun ke 53 peti.'
      },
      {
        id: 'logistik_efisien',
        label: 'Tol & Kereta Logistik (Suplai +14)',
        supply: 14,
        demand: 0,
        quizPrompt: 'Efisiensi distribusi menekan ongkos angkut dan menambah kiriman stok. Apa dampaknya pada harga & stok terjual?',
        quizOptions: ['Harga turun & jumlah naik', 'Harga naik & jumlah turun', 'Tetap'],
        quizAnswer: 'Harga turun & jumlah naik',
        quizExplain: 'Kurva Penawaran bergeser ke kanan: harga turun ke Rp 33.000/paket dan volume transaksi naik ke 67 peti.'
      },
      {
        id: 'panic_buying',
        label: 'BBM Naik + Panic Buying (-14 / +10)',
        supply: -14,
        demand: 10,
        quizPrompt: 'Ongkos angkut naik SEMENTARA warga panik memborong stok. Apa yang terjadi pada harga?',
        quizOptions: ['Naik sangat tajam', 'Turun', 'Tetap'],
        quizAnswer: 'Naik sangat tajam',
        quizExplain: 'Penawaran geser kiri dan Permintaan geser kanan bersamaan mendorong harga melonjak ekstrem hingga Rp 52.000/paket!'
      },
      {
        id: 'hemat_belanja',
        label: 'Warga Hemat Belanja (Minat Beli -12)',
        supply: 0,
        demand: -12,
        quizPrompt: 'Jika rumah tangga memangkas belanja bulanan sementara stok normal, harga paket akan...',
        quizOptions: ['Turun', 'Naik', 'Tetap'],
        quizAnswer: 'Turun',
        quizExplain: 'Permintaan bergeser ke kiri sehingga harga keseimbangan dan volume terjual turun.'
      }
    ],
    microMastery: [
      {
        q: 'Mengapa kenaikan harga BBM memengaruhi harga sayur dan sembako di pasar meski petaninya tidak mengubah luas lahan?',
        choices: [
          'Karena biaya distribusi adalah bagian dari biaya penyediaan barang (menekan Penawaran)',
          'Karena sayur terbuat dari BBM',
          'Karena pembeli tiba-tiba suka harga mahal'
        ],
        answer: 0,
        why: 'Penawaran barang di pasar mencakup biaya produksi sekaligus biaya logistik hingga barang tiba di rak toko.'
      },
      {
        q: 'Jika biaya distribusi naik bersamaan dengan panic buying warga, dampak paling mencolok pada grafik adalah...',
        choices: [
          'Harga keseimbangan melonjak jauh lebih tinggi dibanding perubahan satu variabel saja',
          'Harga pasti tetap',
          'Kedua kurva menghilang'
        ],
        answer: 0,
        why: 'Penawaran geser kiri dan Permintaan geser kanan keduanya memberi tekanan naik pada harga secara berlipat.'
      }
    ],
    macro: {
      title: 'Dari Ongkos Truk ke Cost-Push Inflation & Ekonomi Nasional',
      subtitle: 'Energi dan transportasi adalah input bagi hampir seluruh industri. Saat biaya logistik naik lintas daerah, dampaknya memicu efek domino di ongkos angkutan kota, harga pabrik, hingga perlambatan pertumbuhan PDB nasional.',
      bridgePoints: [
        { level: 'SKALA KIOS & TRUK (MIKRO)', text: 'Biaya kirim naik → pengiriman peti berkurang, harga eceran naik di pasar lokal.' },
        { level: 'SKALA KOTA', text: 'Ongkos angkutan umum, tarif pengiriman UMKM, dan harga makanan/jasa di kota ikut terkerek (efek rambat putaran kedua).' },
        { level: 'SKALA NEGARA (MAKRO)', text: 'Seluruh biaya produksi nasional naik → SRAS bergeser kiri memicu Cost-Push Inflation dan perlambatan PDB; negara merespons dengan bauran subsidi logistik tepat sasaran, bansos, dan kebijakan moneter.' }
      ],
      triggerBadge: 'ESKALASI MAKRO: Kenaikan Harga Energi & Tarif Logistik Antar-Provinsi',
      predictions: [
        {
          id: 'm_costpush',
          dataTag: '1 DATA MAKRO · Biaya Energi & Transportasi Naik di Semua Sektor',
          question: 'Inflasi yang dipicu oleh kenaikan biaya produksi dan logistik di seluruh perekonomian disebut...',
          options: ['Inflasi Dorongan Biaya (Cost-Push)', 'Inflasi Tarikan Permintaan (Demand-Pull)', 'Deflasi'],
          answer: 'Inflasi Dorongan Biaya (Cost-Push)',
          explain: 'Kenaikan harga energi dan angkut menaikkan biaya produksi lintas sektor sehingga mendorong harga naik dari sisi penawaran (cost-push).'
        },
        {
          id: 'm_tradeoff',
          dataTag: '1 DATA MAKRO · Pergeseran SRAS ke Kiri Secara Luas',
          question: 'Saat kurva Penawaran Agregat (SRAS) bergeser ke kiri secara nasional, apa yang terjadi bersamaan pada Inflasi dan PDB Riil?',
          options: ['Inflasi naik & PDB Riil melambat', 'Inflasi turun & PDB Riil naik', 'Keduanya turun drastis'],
          answer: 'Inflasi naik & PDB Riil melambat',
          explain: 'Guncangan biaya menciptakan dilema makro: harga umum meningkat sekaligus aktivitas produksi dan pertumbuhan PDB tertekan.'
        },
        {
          id: 'm_mix',
          dataTag: '1 DATA KEBIJAKAN · Subsidi Logistik & Bantuan Tepat Sasaran',
          question: 'Jika pemerintah menyalurkan subsidi transportasi logistik pangan & memperbaiki efisiensi pelabuhan, efeknya pada SRAS adalah...',
          options: ['Menahan pergeseran SRAS ke kiri', 'Menggeser SRAS makin ke kiri', 'Menghapus permintaan masyarakat'],
          answer: 'Menahan pergeseran SRAS ke kiri',
          explain: 'Penurunan biaya logistik membantu meredam tekanan biaya produksi sehingga kurva SRAS kembali bergerak ke kanan dan inflasi melandai.'
        }
      ],
      defaultShock: -15,
      defaultPolicy: 0,
      shockTerm: {
        academic: 'Guncangan Biaya Energi & Logistik (SRAS)',
        everyday: 'Kenaikan Harga BBM & Tarif Angkut Nasional',
        min: -20,
        max: 10
      },
      policyTerm: {
        academic: 'Bauran Kebijakan Fiskal & Logistik',
        everyday: 'Subsidi Angkut Pangan, Tol Laut & Stabilisasi',
        min: 0,
        max: 20
      },
      modelType: 'sras_shock',
      baseCPI: 115.0,
      baseInflation: 2.8,
      baseGDP: 5400,
      potentialGDP: 5400,
      scenarios: [
        { id: 'fuel_shock', label: 'Lonjakan BBM Nasional (-15)', shock: -15, policy: 0 },
        { id: 'subsidy_buffer', label: 'Subsidi Logistik Pangan (-15 / +10)', shock: -15, policy: 10 },
        { id: 'full_reform', label: 'Reformasi Logistik & Energi (-15 / +16)', shock: -15, policy: 16 },
        { id: 'energy_drop', label: 'Harga Energi Dunia Turun (+10)', shock: 10, policy: 4 }
      ],
      mastery: [
        {
          q: 'Mengapa Cost-Push Inflation akibat kenaikan BBM lebih menantang bagi pembuat kebijakan dibanding inflasi akibat konsumsi berlebih?',
          choices: [
            'Karena harga naik bersamaan dengan melambatnya pertumbuhan PDB (dilema antara tekan inflasi atau jaga pertumbuhan)',
            'Karena harga semua barang otomatis turun',
            'Karena tidak berdampak pada rumah tangga kota'
          ],
          answer: 0,
          why: 'Jika bank sentral mengerem belanja terlalu keras untuk menurunkan inflasi, PDB bisa melambat lebih dalam; oleh sebab itu perlu bauran kebijakan sisi pasokan dan fiskal.'
        },
        {
          q: 'Apa yang dimaksud efek rambat (second-round effect) kenaikan BBM di tingkat kota?',
          choices: [
            'Tarif transportasi, biaya makan, dan harga jasa di kota ikut naik menyusul kenaikan awal biaya logistik',
            'Semua kendaraan kota berhenti beroperasi permanen',
            'Harga barang impor selalu menjadi gratis'
          ],
          answer: 0,
          why: 'Kenaikan biaya angkut merambat ke berbagai barang dan jasa turunan di tingkat kota sehingga mendorong ekspektasi inflasi lebih luas.'
        }
      ]
    }
  }
};
