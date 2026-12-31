// PCMT Fantasy Decks season data. This is the only file that changes as the season goes on.
// PCMT_MATCHES: scheduled series (drives Next Match and the gameweek lock).
// PCMT_RESULTS: finished series with each player's stats; card points and weekly VP are worked out from these.
// Both arrays are written as strict JSON (double quotes, quoted keys, no trailing commas) because the server reads them too.
// Entry formats are explained next to these names in index.html.

var PCMT_MATCHES = [
  {
    "region": "NA",
    "start": "2026-12-20T02:30:00Z",
    "a": "DEI",
    "b": "EDG",
    "bo": 3,
    "hours": 3,
    "url": "https://pcmt.gg/events/s4-na/dei-vs-edg-s4-group-b-2026-12-20"
  },
  {
    "region": "NA",
    "start": "2026-12-20T03:00:00Z",
    "a": "BLG",
    "b": "XLG",
    "bo": 3,
    "hours": 3,
    "url": "https://pcmt.gg/events/s4-na/blg-vs-xlg-s4-group-d-2026-12-20"
  },
  {
    "region": "NA",
    "start": "2026-12-20T20:00:00Z",
    "a": "NBR",
    "b": "PRX",
    "bo": 3,
    "hours": 3,
    "url": "https://pcmt.gg/events/s4-na/nbr-vs-prx-s4-group-c-2026-12-20"
  },
  {
    "region": "NA",
    "start": "2026-12-23T02:00:00Z",
    "a": "BLG",
    "b": "GENG",
    "bo": 3,
    "hours": 3,
    "extra": 1,
    "url": "https://pcmt.gg/events/s4-na/geng-vs-blg-s4-group-d-2026-12-23"
  },
  {
    "region": "NA",
    "start": "2026-12-31T03:00:00Z",
    "a": "BLG",
    "b": "CR",
    "bo": 3,
    "hours": 3,
    "url": "https://pcmt.gg/events/s4-na/blg-vs-cr-s4-swiss-stage-2026-12-31"
  },
  {
    "region": "NA",
    "start": "2027-01-03T00:00:00Z",
    "a": "EDM",
    "b": "GENG",
    "bo": 3,
    "hours": 3,
    "url": "https://pcmt.gg/events/s4-na/edm-vs-geng-s4-swiss-stage-2027-01-03"
  },
  {
    "region": "NA",
    "start": "2027-01-03T02:00:00Z",
    "a": "DEI",
    "b": "LOUD",
    "bo": 3,
    "hours": 3,
    "url": "https://pcmt.gg/events/s4-na/dei-vs-loud-s4-swiss-stage-2027-01-03"
  },
  {
    "region": "NA",
    "start": "2027-01-03T03:00:00Z",
    "a": "FNC",
    "b": "WBG",
    "bo": 3,
    "hours": 3,
    "url": "https://pcmt.gg/events/s4-na/fnc-vs-wbg-s4-group-a-2027-01-03"
  },
  {
    "region": "NA",
    "start": "2027-01-04T01:00:00Z",
    "a": "TANK",
    "b": "EDG",
    "bo": 3,
    "hours": 3,
    "url": "https://pcmt.gg/events/s4-na/tank-vs-edg-s4-swiss-stage-2027-01-04"
  },
  {
    "region": "NA",
    "start": "2027-06-08T04:59:00Z",
    "a": "WOOD",
    "b": "WING",
    "bo": 5,
    "hours": 5,
    "url": "https://pcmt.gg/events/s2-na/wood-vs-wing-s2-group-stage-2027-06-08"
  }
];

var PCMT_RESULTS = [
  {
    "region": "NA",
    "start": "2026-10-24T00:00:00Z",
    "a": "T1",
    "b": "NAVI",
    "winner": "T1",
    "url": "https://pcmt.gg/events/s3-na/t1-vs-navi-s3-playoffs-2026-10-24-2",
    "stats": {
      "crocman": [
        101,
        42,
        21,
        15,
        370,
        79,
        225.3,
        1.688
      ],
      "ceiliuir": [
        56,
        49,
        18,
        3,
        231,
        76,
        152,
        1.102
      ],
      "roro": [
        46,
        50,
        39,
        3,
        177,
        68,
        118,
        0.975
      ],
      "pi": [
        41,
        47,
        32,
        8,
        179,
        69,
        118.9,
        0.94
      ],
      "radical": [
        39,
        56,
        24,
        8,
        173,
        75,
        113.2,
        0.848
      ],
      "kennys": [
        60,
        55,
        27,
        7,
        237,
        68,
        156.9,
        1.111
      ],
      "stingray": [
        57,
        54,
        10,
        12,
        231,
        72,
        147,
        1.028
      ],
      "linus": [
        43,
        56,
        27,
        3,
        189,
        68,
        130.8,
        0.91
      ],
      "kaydeg": [
        47,
        59,
        11,
        10,
        195,
        54,
        129.6,
        0.826
      ],
      "cassie": [
        37,
        59,
        16,
        3,
        156,
        61,
        111.4,
        0.741
      ]
    },
    "maps": [
      {
        "map": "Summit",
        "a": 15,
        "b": 13,
        "k": {
          "crocman": 40,
          "roro": 20,
          "pi": 20,
          "ceiliuir": 20,
          "radical": 12,
          "kennys": 30,
          "kaydeg": 20,
          "stingray": 18,
          "linus": 15,
          "cassie": 13
        },
        "s": {
          "crocman": [
            5,
            5
          ],
          "roro": [
            14,
            2
          ],
          "pi": [
            13,
            2
          ],
          "ceiliuir": [
            6,
            1
          ],
          "radical": [
            12,
            4
          ],
          "kennys": [
            13,
            1
          ],
          "kaydeg": [
            4,
            5
          ],
          "linus": [
            12,
            1
          ],
          "cassie": [
            8,
            1
          ]
        }
      },
      {
        "map": "Split",
        "a": 14,
        "b": 12,
        "k": {
          "crocman": 34,
          "ceiliuir": 25,
          "roro": 17,
          "pi": 8,
          "radical": 10,
          "stingray": 26,
          "linus": 15,
          "cassie": 18,
          "kennys": 17,
          "kaydeg": 18
        },
        "s": {
          "crocman": [
            10,
            7
          ],
          "ceiliuir": [
            5,
            1
          ],
          "roro": [
            15,
            0
          ],
          "pi": [
            13,
            2
          ],
          "radical": [
            6,
            4
          ],
          "linus": [
            12,
            2
          ],
          "cassie": [
            2,
            2
          ],
          "kennys": [
            7,
            4
          ],
          "kaydeg": [
            2,
            3
          ]
        }
      },
      {
        "map": "Lotus",
        "a": 13,
        "b": 5,
        "k": {
          "crocman": 27,
          "radical": 17,
          "pi": 13,
          "ceiliuir": 11,
          "roro": 9,
          "linus": 13,
          "stingray": 13,
          "kennys": 13,
          "kaydeg": 9,
          "cassie": 6
        },
        "s": {
          "crocman": [
            6,
            3
          ],
          "radical": [
            6,
            0
          ],
          "pi": [
            6,
            4
          ],
          "ceiliuir": [
            7,
            1
          ],
          "roro": [
            10,
            1
          ],
          "linus": [
            3,
            0
          ],
          "kennys": [
            7,
            2
          ],
          "kaydeg": [
            5,
            2
          ],
          "cassie": [
            6,
            0
          ]
        }
      }
    ]
  },
  {
    "region": "EMEA",
    "start": "2026-10-24T17:00:00Z",
    "a": "NATS",
    "b": "ATLC",
    "winner": "NATS",
    "url": "https://pcmt.gg/events/s2-emea/nats-vs-atlc-s2-playoffs-2026-10-24",
    "stats": {
      "~heef": [
        53,
        30,
        27,
        1,
        309,
        79,
        207.3,
        1.523
      ],
      "~syim": [
        37,
        30,
        10,
        5,
        200,
        73,
        126.8,
        1.039
      ],
      "reoken": [
        29,
        39,
        13,
        10,
        176,
        67,
        120.4,
        0.845
      ],
      "spolen": [
        25,
        38,
        10,
        5,
        148,
        63,
        96.7,
        0.722
      ],
      "night-emea": [
        47,
        37,
        6,
        6,
        266,
        67,
        169.2,
        1.157
      ],
      "optimus": [
        37,
        35,
        15,
        6,
        221,
        75,
        144.6,
        1.068
      ],
      "~taylorgzz": [
        37,
        39,
        11,
        5,
        232,
        69,
        172.7,
        1.064
      ],
      "sky": [
        29,
        35,
        9,
        4,
        166,
        60,
        106.3,
        0.807
      ],
      "~angel": [
        21,
        37,
        22,
        1,
        138,
        71,
        90.5,
        0.753
      ],
      "denial": [
        39,
        34,
        21,
        5,
        258,
        73,
        174.5,
        1.197
      ]
    },
    "maps": [
      {
        "map": "Sunset",
        "a": 13,
        "b": 11,
        "k": {
          "~heef": 30,
          "~syim": 19,
          "reoken": 11,
          "spolen": 11,
          "night-emea": 28,
          "~taylorgzz": 20,
          "optimus": 21,
          "~angel": 10,
          "sky": 13,
          "denial": 22
        },
        "s": {
          "~heef": [
            12,
            0
          ],
          "~syim": [
            6,
            3
          ],
          "reoken": [
            9,
            4
          ],
          "spolen": [
            5,
            0
          ],
          "night-emea": [
            4,
            3
          ],
          "~taylorgzz": [
            8,
            4
          ],
          "optimus": [
            4,
            3
          ],
          "~angel": [
            19,
            1
          ],
          "sky": [
            2,
            2
          ],
          "denial": [
            11,
            4
          ]
        }
      },
      {
        "map": "Ascent",
        "a": 13,
        "b": 11,
        "k": {
          "~heef": 23,
          "~syim": 18,
          "reoken": 18,
          "spolen": 14,
          "optimus": 16,
          "~taylorgzz": 17,
          "sky": 16,
          "night-emea": 19,
          "~angel": 11,
          "denial": 17
        },
        "s": {
          "~heef": [
            15,
            1
          ],
          "~syim": [
            4,
            2
          ],
          "reoken": [
            4,
            6
          ],
          "spolen": [
            5,
            5
          ],
          "optimus": [
            11,
            3
          ],
          "~taylorgzz": [
            3,
            1
          ],
          "sky": [
            7,
            2
          ],
          "night-emea": [
            2,
            3
          ],
          "~angel": [
            3,
            0
          ],
          "denial": [
            10,
            1
          ]
        }
      }
    ]
  },
  {
    "region": "NA",
    "start": "2026-10-28T23:30:00Z",
    "a": "T1",
    "b": "SPG",
    "winner": "SPG",
    "url": "https://pcmt.gg/events/s3-na/t1-vs-spg-s3-playoffs-2026-10-28-2",
    "stats": {
      "crocman": [
        60,
        49,
        12,
        5,
        267,
        73,
        177,
        1.191
      ],
      "ceiliuir": [
        31,
        48,
        22,
        6,
        162,
        67,
        114.9,
        0.811
      ],
      "roro": [
        37,
        50,
        21,
        3,
        161,
        66,
        102.8,
        0.81
      ],
      "pi": [
        33,
        50,
        19,
        7,
        162,
        61,
        101.5,
        0.751
      ],
      "radical": [
        32,
        51,
        9,
        6,
        153,
        53,
        114.8,
        0.708
      ],
      "cooleo": [
        65,
        39,
        16,
        5,
        272,
        73,
        171.6,
        1.303
      ],
      "phuzzy": [
        54,
        35,
        17,
        8,
        233,
        81,
        160.9,
        1.237
      ],
      "thighs": [
        49,
        35,
        11,
        6,
        202,
        78,
        142.4,
        1.117
      ],
      "dunkn": [
        40,
        36,
        31,
        3,
        179,
        80,
        117.7,
        1.048
      ],
      "derpina": [
        40,
        48,
        10,
        15,
        177,
        72,
        106.8,
        0.84
      ]
    },
    "maps": [
      {
        "map": "Abyss",
        "a": 3,
        "b": 13,
        "k": {
          "crocman": 15,
          "roro": 10,
          "ceiliuir": 8,
          "pi": 4,
          "radical": 6,
          "phuzzy": 17,
          "thighs": 16,
          "dunkn": 14,
          "cooleo": 16,
          "derpina": 8
        },
        "s": {
          "crocman": [
            2,
            2
          ],
          "roro": [
            5,
            1
          ],
          "ceiliuir": [
            5,
            2
          ],
          "pi": [
            8,
            0
          ],
          "radical": [
            3,
            1
          ],
          "phuzzy": [
            8,
            4
          ],
          "thighs": [
            5,
            3
          ],
          "dunkn": [
            8,
            0
          ],
          "cooleo": [
            4,
            0
          ],
          "derpina": [
            4,
            3
          ]
        }
      },
      {
        "map": "Summit",
        "a": 5,
        "b": 13,
        "k": {
          "crocman": 19,
          "pi": 12,
          "ceiliuir": 9,
          "roro": 8,
          "radical": 6,
          "cooleo": 19,
          "phuzzy": 16,
          "derpina": 17,
          "dunkn": 11,
          "thighs": 8
        },
        "s": {
          "crocman": [
            3,
            1
          ],
          "pi": [
            5,
            4
          ],
          "ceiliuir": [
            5,
            0
          ],
          "roro": [
            3,
            1
          ],
          "radical": [
            2,
            1
          ],
          "cooleo": [
            7,
            2
          ],
          "phuzzy": [
            4,
            0
          ],
          "derpina": [
            4,
            6
          ],
          "dunkn": [
            7,
            1
          ],
          "thighs": [
            3,
            2
          ]
        }
      },
      {
        "map": "Lotus",
        "a": 14,
        "b": 16,
        "k": {
          "crocman": 26,
          "roro": 19,
          "radical": 20,
          "ceiliuir": 14,
          "pi": 17,
          "cooleo": 30,
          "thighs": 25,
          "phuzzy": 21,
          "dunkn": 15,
          "derpina": 15
        },
        "s": {
          "crocman": [
            7,
            2
          ],
          "roro": [
            13,
            1
          ],
          "radical": [
            4,
            4
          ],
          "ceiliuir": [
            12,
            4
          ],
          "pi": [
            6,
            3
          ],
          "cooleo": [
            5,
            3
          ],
          "thighs": [
            3,
            1
          ],
          "phuzzy": [
            5,
            4
          ],
          "dunkn": [
            16,
            2
          ],
          "derpina": [
            2,
            6
          ]
        }
      }
    ]
  },
  {
    "region": "EMEA",
    "start": "2026-11-01T19:00:00Z",
    "a": "NOOT",
    "b": "SEAL",
    "winner": "SEAL",
    "url": "https://pcmt.gg/events/s2-emea/noot-vs-seal-s2-playoffs-2026-11-01",
    "stats": {
      "haike": [
        36,
        42,
        25,
        6,
        206,
        73,
        148.7,
        1.025
      ],
      "taylorgzz": [
        41,
        46,
        16,
        4,
        227,
        66,
        152.9,
        0.994
      ],
      "jamit": [
        38,
        43,
        15,
        4,
        202,
        75,
        133.5,
        0.964
      ],
      "king": [
        43,
        44,
        6,
        8,
        213,
        64,
        134.2,
        0.936
      ],
      "pengu": [
        18,
        44,
        11,
        0,
        100,
        53,
        78.7,
        0.534
      ],
      "~nana": [
        48,
        28,
        24,
        7,
        260,
        87,
        176.3,
        1.366
      ],
      "ghrf6": [
        50,
        32,
        13,
        8,
        236,
        82,
        156.8,
        1.243
      ],
      "hmmmdead": [
        47,
        40,
        12,
        10,
        238,
        82,
        167.7,
        1.173
      ],
      "eva": [
        39,
        37,
        31,
        4,
        196,
        76,
        131.2,
        1.087
      ],
      "otaka": [
        29,
        40,
        18,
        4,
        167,
        76,
        112.3,
        0.862
      ]
    },
    "maps": [
      {
        "map": "Ascent",
        "a": 5,
        "b": 13,
        "k": {
          "haike": 10,
          "jamit": 13,
          "taylorgzz": 13,
          "king": 10,
          "pengu": 5,
          "ghrf6": 22,
          "~nana": 17,
          "hmmmdead": 13,
          "eva": 12,
          "otaka": 11
        },
        "s": {
          "haike": [
            9,
            1
          ],
          "jamit": [
            2,
            2
          ],
          "taylorgzz": [
            1,
            1
          ],
          "king": [
            2,
            2
          ],
          "pengu": [
            0,
            0
          ],
          "ghrf6": [
            3,
            3
          ],
          "~nana": [
            11,
            4
          ],
          "hmmmdead": [
            5,
            3
          ],
          "eva": [
            6,
            0
          ],
          "otaka": [
            5,
            2
          ]
        }
      },
      {
        "map": "Haven",
        "a": 13,
        "b": 9,
        "k": {
          "jamit": 19,
          "king": 23,
          "taylorgzz": 18,
          "haike": 16,
          "pengu": 8,
          "hmmmdead": 19,
          "eva": 16,
          "ghrf6": 16,
          "otaka": 12,
          "~nana": 11
        },
        "s": {
          "jamit": [
            9,
            1
          ],
          "king": [
            2,
            4
          ],
          "taylorgzz": [
            13,
            2
          ],
          "haike": [
            14,
            3
          ],
          "pengu": [
            8,
            0
          ],
          "hmmmdead": [
            4,
            4
          ],
          "eva": [
            13,
            3
          ],
          "ghrf6": [
            4,
            3
          ],
          "otaka": [
            8,
            1
          ],
          "~nana": [
            10,
            1
          ]
        }
      },
      {
        "map": "Abyss",
        "a": 2,
        "b": 13,
        "k": {
          "taylorgzz": 10,
          "haike": 10,
          "king": 10,
          "jamit": 6,
          "pengu": 5,
          "~nana": 20,
          "hmmmdead": 15,
          "eva": 11,
          "ghrf6": 12,
          "otaka": 6
        },
        "s": {
          "taylorgzz": [
            2,
            1
          ],
          "haike": [
            2,
            2
          ],
          "king": [
            2,
            2
          ],
          "jamit": [
            4,
            1
          ],
          "pengu": [
            3,
            0
          ],
          "~nana": [
            3,
            2
          ],
          "hmmmdead": [
            3,
            3
          ],
          "eva": [
            12,
            1
          ],
          "ghrf6": [
            6,
            2
          ],
          "otaka": [
            5,
            1
          ]
        }
      }
    ]
  },
  {
    "region": "EMEA",
    "start": "2026-11-05T21:30:00Z",
    "a": "NATS",
    "b": "NIP",
    "winner": "NIP",
    "url": "https://pcmt.gg/events/s2-emea/nats-vs-nip-s2-playoffs-2026-11-05",
    "stats": {
      "asra": [
        45,
        30,
        3,
        3,
        259,
        76,
        164.5,
        1.212
      ],
      "denial": [
        36,
        33,
        13,
        5,
        239,
        65,
        157.5,
        1.075
      ],
      "~syim": [
        29,
        36,
        17,
        2,
        182,
        67,
        111.4,
        0.875
      ],
      "reoken": [
        25,
        32,
        12,
        5,
        178,
        70,
        122.5,
        0.874
      ],
      "spolen": [
        17,
        32,
        22,
        3,
        111,
        76,
        72.3,
        0.724
      ],
      "kai": [
        60,
        27,
        8,
        14,
        346,
        83,
        220.2,
        1.604
      ],
      "pandyro": [
        39,
        35,
        14,
        6,
        251,
        76,
        167.4,
        1.155
      ],
      "sb": [
        32,
        35,
        12,
        5,
        201,
        67,
        122.6,
        0.923
      ],
      "jinno": [
        14,
        26,
        23,
        1,
        85,
        70,
        54.8,
        0.685
      ],
      "goofy": [
        18,
        29,
        8,
        2,
        110,
        63,
        80,
        0.673
      ]
    },
    "maps": [
      {
        "map": "Ascent",
        "a": 12,
        "b": 12,
        "k": {
          "asra": 28,
          "denial": 22,
          "~syim": 13,
          "reoken": 10,
          "spolen": 7,
          "kai": 28,
          "pandyro": 22,
          "goofy": 12,
          "sb": 11,
          "jinno": 5
        },
        "s": {
          "asra": [
            0,
            3
          ],
          "denial": [
            10,
            5
          ],
          "~syim": [
            9,
            1
          ],
          "reoken": [
            7,
            3
          ],
          "spolen": [
            16,
            0
          ],
          "kai": [
            2,
            8
          ],
          "pandyro": [
            8,
            3
          ],
          "goofy": [
            2,
            2
          ],
          "sb": [
            7,
            0
          ],
          "jinno": [
            13,
            1
          ]
        }
      },
      {
        "map": "Split",
        "a": 9,
        "b": 13,
        "k": {
          "asra": 17,
          "reoken": 15,
          "~syim": 16,
          "denial": 14,
          "spolen": 10,
          "kai": 32,
          "sb": 21,
          "pandyro": 17,
          "jinno": 9,
          "goofy": 6
        },
        "s": {
          "asra": [
            3,
            0
          ],
          "reoken": [
            6,
            2
          ],
          "~syim": [
            8,
            1
          ],
          "denial": [
            3,
            1
          ],
          "spolen": [
            7,
            3
          ],
          "kai": [
            6,
            7
          ],
          "sb": [
            6,
            5
          ],
          "pandyro": [
            7,
            3
          ],
          "jinno": [
            10,
            0
          ],
          "goofy": [
            6,
            0
          ]
        }
      }
    ]
  },
  {
    "region": "EMEA",
    "start": "2026-11-15T15:00:00Z",
    "a": "SOG",
    "b": "XTC",
    "winner": "XTC",
    "url": "https://pcmt.gg/events/s2-emea/sog-vs-xtc-s2-playoffs-2026-11-15",
    "stats": {
      "faye": [
        32,
        30,
        8,
        3,
        244,
        76,
        150.3,
        1.079
      ],
      "magmoz": [
        21,
        28,
        9,
        3,
        185,
        59,
        123.5,
        0.828
      ],
      "alet": [
        19,
        30,
        8,
        6,
        166,
        68,
        110.5,
        0.761
      ],
      "charlotte": [
        8,
        29,
        4,
        0,
        65,
        41,
        51.3,
        0.353
      ],
      "alexx": [
        30,
        21,
        20,
        6,
        243,
        81,
        155.4,
        1.259
      ],
      "~kaiser": [
        31,
        25,
        21,
        5,
        237,
        87,
        143.9,
        1.221
      ],
      "riyako": [
        28,
        18,
        17,
        1,
        195,
        81,
        140.6,
        1.209
      ],
      "sinderinho": [
        30,
        20,
        7,
        5,
        227,
        89,
        145.3,
        1.19
      ],
      "yessi": [
        29,
        21,
        10,
        3,
        197,
        70,
        126.5,
        1.076
      ],
      "k9": [
        25,
        31,
        7,
        5,
        203,
        76,
        130.8,
        0.909
      ]
    },
    "maps": [
      {
        "map": "Summit",
        "a": 10,
        "b": 13,
        "k": {
          "faye": 27,
          "alet": 14,
          "magmoz": 12,
          "charlotte": 4,
          "sinderinho": 20,
          "alexx": 19,
          "~kaiser": 16,
          "riyako": 12,
          "yessi": 13,
          "k9": 17
        },
        "s": {
          "faye": [
            5,
            3
          ],
          "alet": [
            6,
            4
          ],
          "magmoz": [
            6,
            2
          ],
          "charlotte": [
            4,
            0
          ],
          "sinderinho": [
            6,
            3
          ],
          "alexx": [
            4,
            3
          ],
          "~kaiser": [
            13,
            2
          ],
          "riyako": [
            10,
            0
          ],
          "yessi": [
            6,
            1
          ],
          "k9": [
            3,
            5
          ]
        }
      },
      {
        "map": "Sunset",
        "a": 1,
        "b": 13,
        "k": {
          "magmoz": 9,
          "alet": 5,
          "faye": 5,
          "charlotte": 4,
          "riyako": 16,
          "yessi": 16,
          "~kaiser": 15,
          "alexx": 11,
          "sinderinho": 10,
          "k9": 8
        },
        "s": {
          "magmoz": [
            3,
            1
          ],
          "alet": [
            2,
            2
          ],
          "faye": [
            3,
            0
          ],
          "charlotte": [
            0,
            0
          ],
          "riyako": [
            7,
            1
          ],
          "yessi": [
            4,
            2
          ],
          "~kaiser": [
            8,
            3
          ],
          "alexx": [
            16,
            3
          ],
          "sinderinho": [
            1,
            2
          ],
          "k9": [
            4,
            0
          ]
        }
      }
    ]
  },
  {
    "region": "NA",
    "start": "2026-11-18T03:00:00Z",
    "a": "FNC",
    "b": "WBG",
    "winner": "FNC",
    "url": "https://pcmt.gg/events/s4-na/fnc-vs-wbg-s4-group-a-2026-11-18",
    "stats": {
      "claps-s4": [
        56,
        20,
        10,
        15,
        404,
        90,
        239,
        1.812
      ],
      "~caesparz": [
        24,
        26,
        12,
        4,
        196,
        74,
        147.6,
        1.016
      ],
      "nameless-s4": [
        29,
        25,
        9,
        3,
        200,
        68,
        126.8,
        1.013
      ],
      "radical-s4": [
        26,
        23,
        10,
        3,
        178,
        76,
        115.6,
        0.995
      ],
      "psyclone-s4": [
        20,
        24,
        21,
        3,
        148,
        87,
        104.6,
        0.969
      ],
      "pavel-s4": [
        40,
        29,
        8,
        7,
        306,
        66,
        192.7,
        1.276
      ],
      "caleb-s4": [
        30,
        31,
        8,
        0,
        218,
        61,
        142.6,
        0.967
      ],
      "igneous-s4": [
        19,
        33,
        10,
        2,
        164,
        61,
        101.6,
        0.695
      ],
      "lucas-s4": [
        18,
        31,
        6,
        1,
        151,
        61,
        106.2,
        0.691
      ],
      "tery-s4": [
        11,
        31,
        14,
        0,
        100,
        63,
        69.8,
        0.556
      ]
    },
    "maps": [
      {
        "map": "Lotus",
        "a": 13,
        "b": 4,
        "k": {
          "claps-s4": 25,
          "radical-s4": 19,
          "~caesparz": 12,
          "nameless-s4": 12,
          "psyclone-s4": 7,
          "pavel-s4": 17,
          "igneous-s4": 10,
          "tery-s4": 9,
          "caleb-s4": 10,
          "lucas-s4": 5
        },
        "s": {
          "claps-s4": [
            5,
            7
          ],
          "radical-s4": [
            4,
            2
          ],
          "~caesparz": [
            6,
            2
          ],
          "nameless-s4": [
            5,
            2
          ],
          "psyclone-s4": [
            11,
            1
          ],
          "pavel-s4": [
            5,
            1
          ],
          "igneous-s4": [
            4,
            1
          ],
          "tery-s4": [
            4,
            0
          ],
          "caleb-s4": [
            3,
            0
          ],
          "lucas-s4": [
            2,
            1
          ]
        }
      },
      {
        "map": "Corrode",
        "a": 13,
        "b": 8,
        "k": {
          "claps-s4": 31,
          "nameless-s4": 17,
          "psyclone-s4": 13,
          "~caesparz": 12,
          "radical-s4": 7,
          "pavel-s4": 23,
          "caleb-s4": 20,
          "lucas-s4": 13,
          "igneous-s4": 9,
          "tery-s4": 2
        },
        "s": {
          "claps-s4": [
            5,
            8
          ],
          "nameless-s4": [
            4,
            1
          ],
          "psyclone-s4": [
            10,
            2
          ],
          "~caesparz": [
            6,
            2
          ],
          "radical-s4": [
            6,
            1
          ],
          "pavel-s4": [
            3,
            6
          ],
          "caleb-s4": [
            5,
            0
          ],
          "lucas-s4": [
            4,
            0
          ],
          "igneous-s4": [
            6,
            1
          ],
          "tery-s4": [
            10,
            0
          ]
        }
      }
    ]
  },
  {
    "region": "NA",
    "start": "2026-11-20T01:00:00Z",
    "a": "EDM",
    "b": "CR",
    "winner": "EDM",
    "url": "https://pcmt.gg/events/s4-na/edm-vs-cr-s4-group-b-2026-11-20",
    "stats": {
      "james-s4": [
        56,
        34,
        21,
        7,
        325,
        88,
        212.8,
        1.524
      ],
      "jaypee-s4": [
        56,
        34,
        11,
        10,
        319,
        86,
        200.9,
        1.442
      ],
      "li-s4": [
        34,
        27,
        16,
        6,
        183,
        78,
        111.7,
        1.033
      ],
      "hascan-s4": [
        33,
        29,
        10,
        3,
        172,
        65,
        110.5,
        0.934
      ],
      "~caesparz": [
        13,
        22,
        14,
        1,
        143,
        73,
        99.9,
        0.8
      ],
      "corina-s4": [
        8,
        12,
        5,
        1,
        129,
        84,
        78.6,
        0.772
      ],
      "nolan-s4": [
        43,
        41,
        17,
        5,
        259,
        80,
        165.7,
        1.155
      ],
      "apple-s4": [
        39,
        39,
        7,
        6,
        224,
        67,
        145.9,
        0.994
      ],
      "jooah-s4": [
        32,
        42,
        18,
        6,
        187,
        61,
        118,
        0.851
      ],
      "nut-s4": [
        28,
        41,
        16,
        1,
        162,
        67,
        108.1,
        0.801
      ],
      "ceiliuir-s4": [
        16,
        37,
        19,
        3,
        101,
        63,
        65.2,
        0.596
      ]
    },
    "maps": [
      {
        "map": "Corrode",
        "a": 16,
        "b": 14,
        "k": {
          "jaypee-s4": 29,
          "james-s4": 27,
          "hascan-s4": 26,
          "li-s4": 18,
          "~caesparz": 13,
          "nolan-s4": 26,
          "jooah-s4": 20,
          "apple-s4": 22,
          "nut-s4": 20,
          "ceiliuir-s4": 14
        },
        "s": {
          "jaypee-s4": [
            7,
            3
          ],
          "james-s4": [
            10,
            6
          ],
          "hascan-s4": [
            4,
            3
          ],
          "li-s4": [
            13,
            0
          ],
          "~caesparz": [
            14,
            1
          ],
          "nolan-s4": [
            14,
            4
          ],
          "jooah-s4": [
            16,
            3
          ],
          "apple-s4": [
            4,
            6
          ],
          "nut-s4": [
            11,
            1
          ],
          "ceiliuir-s4": [
            10,
            3
          ]
        }
      },
      {
        "map": "Lotus",
        "a": 13,
        "b": 6,
        "k": {
          "james-s4": 29,
          "jaypee-s4": 27,
          "li-s4": 16,
          "corina-s4": 8,
          "hascan-s4": 7,
          "apple-s4": 17,
          "nolan-s4": 17,
          "jooah-s4": 12,
          "nut-s4": 8,
          "ceiliuir-s4": 2
        },
        "s": {
          "james-s4": [
            11,
            1
          ],
          "jaypee-s4": [
            4,
            7
          ],
          "li-s4": [
            3,
            6
          ],
          "corina-s4": [
            5,
            1
          ],
          "hascan-s4": [
            6,
            0
          ],
          "apple-s4": [
            3,
            0
          ],
          "nolan-s4": [
            3,
            1
          ],
          "jooah-s4": [
            2,
            3
          ],
          "nut-s4": [
            5,
            0
          ],
          "ceiliuir-s4": [
            9,
            0
          ]
        }
      }
    ]
  },
  {
    "region": "NA",
    "start": "2026-11-22T02:00:00Z",
    "a": "NBR",
    "b": "PRX",
    "winner": "NBR",
    "url": "https://pcmt.gg/events/s4-na/nbr-vs-prx-s4-group-c-2026-11-22",
    "stats": {
      "josh-s4": [
        68,
        43,
        21,
        4,
        298,
        70,
        199.6,
        1.384
      ],
      "platy-s4": [
        49,
        45,
        23,
        9,
        231,
        73,
        164.9,
        1.135
      ],
      "art-s4": [
        45,
        46,
        11,
        2,
        201,
        70,
        125.6,
        0.942
      ],
      "makya-s4": [
        35,
        47,
        19,
        5,
        162,
        75,
        99.9,
        0.828
      ],
      "lore-s4": [
        29,
        46,
        27,
        1,
        130,
        70,
        85,
        0.759
      ],
      "crocman-s4": [
        65,
        44,
        12,
        11,
        284,
        71,
        181.5,
        1.278
      ],
      "jaden-s4": [
        63,
        46,
        10,
        16,
        284,
        76,
        177.2,
        1.244
      ],
      "toastemup-s4": [
        44,
        48,
        27,
        5,
        214,
        73,
        145.9,
        1.038
      ],
      "tawn-s4": [
        33,
        45,
        25,
        5,
        155,
        68,
        101.9,
        0.831
      ],
      "hankyjanky-s4": [
        22,
        43,
        26,
        5,
        107,
        67,
        67.5,
        0.662
      ]
    },
    "maps": [
      {
        "map": "Lotus",
        "a": 8,
        "b": 13,
        "k": {
          "josh-s4": 25,
          "platy-s4": 13,
          "art-s4": 15,
          "makya-s4": 9,
          "lore-s4": 6,
          "crocman-s4": 21,
          "toastemup-s4": 21,
          "jaden-s4": 21,
          "tawn-s4": 15,
          "hankyjanky-s4": 7
        },
        "s": {
          "josh-s4": [
            5,
            0
          ],
          "platy-s4": [
            7,
            2
          ],
          "art-s4": [
            5,
            1
          ],
          "makya-s4": [
            4,
            1
          ],
          "lore-s4": [
            7,
            0
          ],
          "crocman-s4": [
            5,
            3
          ],
          "toastemup-s4": [
            7,
            4
          ],
          "jaden-s4": [
            4,
            6
          ],
          "tawn-s4": [
            11,
            2
          ],
          "hankyjanky-s4": [
            14,
            2
          ]
        }
      },
      {
        "map": "Summit",
        "a": 13,
        "b": 5,
        "k": {
          "josh-s4": 26,
          "platy-s4": 14,
          "art-s4": 14,
          "makya-s4": 11,
          "lore-s4": 10,
          "crocman-s4": 19,
          "toastemup-s4": 11,
          "jaden-s4": 14,
          "tawn-s4": 7,
          "hankyjanky-s4": 5
        },
        "s": {
          "josh-s4": [
            8,
            3
          ],
          "platy-s4": [
            10,
            3
          ],
          "art-s4": [
            0,
            0
          ],
          "makya-s4": [
            5,
            2
          ],
          "lore-s4": [
            9,
            1
          ],
          "crocman-s4": [
            6,
            3
          ],
          "toastemup-s4": [
            12,
            0
          ],
          "jaden-s4": [
            4,
            3
          ],
          "tawn-s4": [
            7,
            1
          ],
          "hankyjanky-s4": [
            8,
            2
          ]
        }
      },
      {
        "map": "Sunset",
        "a": 13,
        "b": 11,
        "k": {
          "platy-s4": 22,
          "josh-s4": 17,
          "art-s4": 16,
          "makya-s4": 15,
          "lore-s4": 13,
          "jaden-s4": 28,
          "crocman-s4": 25,
          "toastemup-s4": 12,
          "tawn-s4": 11,
          "hankyjanky-s4": 10
        },
        "s": {
          "platy-s4": [
            6,
            4
          ],
          "josh-s4": [
            8,
            1
          ],
          "art-s4": [
            6,
            1
          ],
          "makya-s4": [
            10,
            2
          ],
          "lore-s4": [
            11,
            0
          ],
          "jaden-s4": [
            2,
            7
          ],
          "crocman-s4": [
            1,
            5
          ],
          "toastemup-s4": [
            8,
            1
          ],
          "tawn-s4": [
            7,
            2
          ],
          "hankyjanky-s4": [
            4,
            1
          ]
        }
      }
    ]
  },
  {
    "region": "NA",
    "start": "2026-11-23T02:00:00Z",
    "a": "BLG",
    "b": "TANK",
    "winner": "TANK",
    "url": "https://pcmt.gg/events/s4-na/blg-vs-tank-s4-group-d-2026-11-23",
    "stats": {
      "phuzzy-s4": [
        49,
        43,
        12,
        5,
        239,
        77,
        159.6,
        1.127
      ],
      "stingray-s4": [
        46,
        42,
        11,
        5,
        236,
        74,
        157.3,
        1.085
      ],
      "asher-s4": [
        41,
        39,
        21,
        6,
        195,
        67,
        132.5,
        1.016
      ],
      "amara-s4": [
        37,
        44,
        20,
        6,
        193,
        67,
        121.5,
        0.908
      ],
      "caesparz-s4": [
        31,
        45,
        26,
        3,
        177,
        72,
        129.3,
        0.903
      ],
      "linus-s4": [
        48,
        36,
        20,
        2,
        229,
        75,
        167,
        1.216
      ],
      "angus-s4": [
        48,
        44,
        21,
        8,
        257,
        74,
        166.2,
        1.152
      ],
      "kaydeg-s4": [
        47,
        45,
        17,
        11,
        236,
        79,
        155.5,
        1.108
      ],
      "ahsum-s4": [
        41,
        38,
        4,
        8,
        189,
        70,
        123.2,
        0.944
      ],
      "androobee-s4": [
        29,
        41,
        32,
        3,
        163,
        74,
        109.4,
        0.894
      ]
    },
    "maps": [
      {
        "map": "Haven",
        "a": 16,
        "b": 18,
        "k": {
          "stingray-s4": 29,
          "phuzzy-s4": 27,
          "asher-s4": 26,
          "caesparz-s4": 20,
          "amara-s4": 17,
          "angus-s4": 31,
          "kaydeg-s4": 30,
          "linus-s4": 25,
          "androobee-s4": 19,
          "ahsum-s4": 21
        },
        "s": {
          "stingray-s4": [
            8,
            3
          ],
          "phuzzy-s4": [
            9,
            3
          ],
          "asher-s4": [
            9,
            4
          ],
          "caesparz-s4": [
            14,
            0
          ],
          "amara-s4": [
            12,
            4
          ],
          "angus-s4": [
            13,
            5
          ],
          "kaydeg-s4": [
            10,
            7
          ],
          "linus-s4": [
            7,
            0
          ],
          "androobee-s4": [
            23,
            3
          ],
          "ahsum-s4": [
            4,
            5
          ]
        }
      },
      {
        "map": "Summit",
        "a": 10,
        "b": 13,
        "k": {
          "phuzzy-s4": 22,
          "amara-s4": 20,
          "stingray-s4": 17,
          "asher-s4": 15,
          "caesparz-s4": 11,
          "linus-s4": 23,
          "ahsum-s4": 20,
          "kaydeg-s4": 17,
          "angus-s4": 17,
          "androobee-s4": 10
        },
        "s": {
          "phuzzy-s4": [
            3,
            2
          ],
          "amara-s4": [
            8,
            2
          ],
          "stingray-s4": [
            3,
            2
          ],
          "asher-s4": [
            12,
            2
          ],
          "caesparz-s4": [
            12,
            3
          ],
          "linus-s4": [
            13,
            2
          ],
          "ahsum-s4": [
            0,
            3
          ],
          "kaydeg-s4": [
            7,
            4
          ],
          "angus-s4": [
            8,
            3
          ],
          "androobee-s4": [
            9,
            0
          ]
        }
      }
    ]
  },
  {
    "region": "NA",
    "start": "2026-11-26T03:00:00Z",
    "a": "LOUD",
    "b": "SRG",
    "winner": "SRG",
    "url": "https://pcmt.gg/events/s4-na/loud-vs-srg-s4-group-a-2026-11-26",
    "stats": {
      "sizeable-s4": [
        38,
        28,
        13,
        7,
        250,
        79,
        154.1,
        1.203
      ],
      "avi-s4": [
        32,
        33,
        7,
        8,
        224,
        64,
        154.4,
        0.997
      ],
      "tenyaku-s4": [
        25,
        29,
        8,
        5,
        178,
        69,
        120.9,
        0.883
      ],
      "dino-s4": [
        23,
        29,
        13,
        2,
        158,
        60,
        99.1,
        0.8
      ],
      "roro-s4": [
        18,
        32,
        16,
        3,
        127,
        64,
        79.8,
        0.687
      ],
      "colt-s4": [
        53,
        25,
        6,
        8,
        348,
        76,
        227.1,
        1.567
      ],
      "pumpkin-s4": [
        26,
        24,
        18,
        1,
        174,
        79,
        113.2,
        1.013
      ],
      "platinum-s4": [
        26,
        23,
        13,
        0,
        168,
        69,
        109.7,
        0.958
      ],
      "paul-s4": [
        12,
        29,
        7,
        1,
        82,
        60,
        54.8,
        0.513
      ],
      "pietamoon-s4": [
        34,
        35,
        18,
        7,
        250,
        74,
        163,
        1.113
      ]
    },
    "maps": [
      {
        "map": "Sunset",
        "a": 8,
        "b": 13,
        "k": {
          "avi-s4": 22,
          "dino-s4": 15,
          "sizeable-s4": 13,
          "tenyaku-s4": 8,
          "roro-s4": 9,
          "colt-s4": 26,
          "platinum-s4": 15,
          "pumpkin-s4": 10,
          "paul-s4": 10,
          "pietamoon-s4": 19
        },
        "s": {
          "avi-s4": [
            3,
            7
          ],
          "dino-s4": [
            5,
            1
          ],
          "sizeable-s4": [
            6,
            2
          ],
          "tenyaku-s4": [
            3,
            2
          ],
          "roro-s4": [
            8,
            0
          ],
          "colt-s4": [
            5,
            4
          ],
          "platinum-s4": [
            8,
            0
          ],
          "pumpkin-s4": [
            11,
            0
          ],
          "paul-s4": [
            5,
            1
          ],
          "pietamoon-s4": [
            11,
            4
          ]
        }
      },
      {
        "map": "Abyss",
        "a": 8,
        "b": 13,
        "k": {
          "sizeable-s4": 25,
          "tenyaku-s4": 17,
          "roro-s4": 9,
          "dino-s4": 8,
          "avi-s4": 10,
          "colt-s4": 27,
          "pumpkin-s4": 16,
          "platinum-s4": 11,
          "paul-s4": 2,
          "pietamoon-s4": 15
        },
        "s": {
          "sizeable-s4": [
            7,
            5
          ],
          "tenyaku-s4": [
            5,
            3
          ],
          "roro-s4": [
            8,
            3
          ],
          "dino-s4": [
            8,
            1
          ],
          "avi-s4": [
            4,
            1
          ],
          "colt-s4": [
            1,
            4
          ],
          "pumpkin-s4": [
            7,
            1
          ],
          "platinum-s4": [
            5,
            0
          ],
          "paul-s4": [
            2,
            0
          ],
          "pietamoon-s4": [
            7,
            3
          ]
        }
      }
    ]
  },
  {
    "region": "NA",
    "start": "2026-11-28T00:00:00Z",
    "a": "DEI",
    "b": "EDG",
    "winner": "DEI",
    "url": "https://pcmt.gg/events/s4-na/dei-vs-edg-s4-group-b-2026-11-28",
    "stats": {
      "snowfall-s4": [
        44,
        22,
        18,
        4,
        320,
        76,
        200.3,
        1.537
      ],
      "haych-s4": [
        42,
        22,
        16,
        7,
        328,
        84,
        204.1,
        1.53
      ],
      "teklo-s4": [
        31,
        25,
        8,
        5,
        218,
        76,
        144.3,
        1.108
      ],
      "~caleb": [
        18,
        25,
        13,
        3,
        145,
        70,
        107.3,
        0.837
      ],
      "slow-s4": [
        15,
        22,
        21,
        0,
        124,
        73,
        76.9,
        0.809
      ],
      "izz-s4": [
        34,
        29,
        7,
        11,
        283,
        73,
        188.8,
        1.202
      ],
      "~night": [
        33,
        30,
        10,
        3,
        268,
        68,
        163.9,
        1.115
      ],
      "xyn-s4": [
        17,
        34,
        13,
        1,
        158,
        70,
        113.2,
        0.731
      ],
      "dunkn-s4": [
        16,
        30,
        20,
        2,
        120,
        54,
        66.7,
        0.639
      ],
      "neckolas-s4": [
        16,
        27,
        5,
        1,
        117,
        51,
        81,
        0.609
      ]
    },
    "maps": [
      {
        "map": "Sunset",
        "a": 13,
        "b": 4,
        "k": {
          "snowfall-s4": 26,
          "haych-s4": 17,
          "teklo-s4": 13,
          "slow-s4": 10,
          "~caleb": 5,
          "izz-s4": 15,
          "~night": 19,
          "xyn-s4": 7,
          "neckolas-s4": 6,
          "dunkn-s4": 3
        },
        "s": {
          "snowfall-s4": [
            8,
            3
          ],
          "haych-s4": [
            8,
            4
          ],
          "teklo-s4": [
            5,
            2
          ],
          "slow-s4": [
            7,
            0
          ],
          "~caleb": [
            5,
            0
          ],
          "izz-s4": [
            6,
            6
          ],
          "~night": [
            2,
            2
          ],
          "xyn-s4": [
            4,
            0
          ],
          "neckolas-s4": [
            3,
            0
          ],
          "dunkn-s4": [
            5,
            0
          ]
        }
      },
      {
        "map": "Lotus",
        "a": 13,
        "b": 7,
        "k": {
          "haych-s4": 25,
          "snowfall-s4": 18,
          "teklo-s4": 18,
          "~caleb": 13,
          "slow-s4": 5,
          "izz-s4": 19,
          "~night": 14,
          "dunkn-s4": 13,
          "xyn-s4": 10,
          "neckolas-s4": 10
        },
        "s": {
          "haych-s4": [
            8,
            3
          ],
          "snowfall-s4": [
            10,
            1
          ],
          "teklo-s4": [
            3,
            3
          ],
          "~caleb": [
            8,
            3
          ],
          "slow-s4": [
            14,
            0
          ],
          "izz-s4": [
            1,
            5
          ],
          "~night": [
            8,
            1
          ],
          "dunkn-s4": [
            15,
            2
          ],
          "xyn-s4": [
            9,
            1
          ],
          "neckolas-s4": [
            2,
            1
          ]
        }
      }
    ]
  },
  {
    "region": "EMEA",
    "start": "2026-11-29T16:00:00Z",
    "a": "HOT",
    "b": "ATLC",
    "winner": "HOT",
    "url": "https://pcmt.gg/events/s2-emea/hot-vs-atlc-s2-playoffs-2026-11-29",
    "stats": {
      "shipty": [
        54,
        28,
        13,
        12,
        360,
        81,
        231.6,
        1.603
      ],
      "tonnoman": [
        38,
        24,
        24,
        2,
        228,
        72,
        146.3,
        1.256
      ],
      "duck": [
        29,
        27,
        11,
        5,
        211,
        77,
        151.4,
        1.069
      ],
      "bi0": [
        27,
        24,
        17,
        1,
        177,
        81,
        119.7,
        1.041
      ],
      "hioz": [
        28,
        25,
        13,
        5,
        184,
        79,
        118.5,
        1.012
      ],
      "night-emea": [
        40,
        37,
        7,
        8,
        250,
        74,
        159.6,
        1.1
      ],
      "optimus": [
        31,
        33,
        12,
        4,
        213,
        65,
        145.1,
        0.987
      ],
      "bonkashi": [
        24,
        37,
        14,
        1,
        168,
        61,
        102.8,
        0.748
      ],
      "angel-emea": [
        16,
        32,
        11,
        2,
        110,
        63,
        71.2,
        0.609
      ],
      "sky": [
        17,
        37,
        6,
        3,
        123,
        49,
        78,
        0.518
      ]
    },
    "maps": [
      {
        "map": "Abyss",
        "a": 13,
        "b": 10,
        "k": {
          "shipty": 29,
          "bi0": 16,
          "duck": 16,
          "hioz": 10,
          "tonnoman": 15,
          "night-emea": 25,
          "optimus": 16,
          "sky": 12,
          "bonkashi": 10,
          "angel-emea": 7
        },
        "s": {
          "shipty": [
            6,
            6
          ],
          "bi0": [
            7,
            1
          ],
          "duck": [
            2,
            1
          ],
          "hioz": [
            11,
            2
          ],
          "tonnoman": [
            5,
            1
          ],
          "night-emea": [
            3,
            6
          ],
          "optimus": [
            5,
            1
          ],
          "sky": [
            3,
            2
          ],
          "bonkashi": [
            9,
            1
          ],
          "angel-emea": [
            5,
            2
          ]
        }
      },
      {
        "map": "Ascent",
        "a": 13,
        "b": 7,
        "k": {
          "tonnoman": 23,
          "shipty": 25,
          "duck": 13,
          "hioz": 18,
          "bi0": 11,
          "optimus": 15,
          "night-emea": 15,
          "bonkashi": 14,
          "angel-emea": 9,
          "sky": 5
        },
        "s": {
          "tonnoman": [
            19,
            1
          ],
          "shipty": [
            7,
            6
          ],
          "duck": [
            9,
            4
          ],
          "hioz": [
            2,
            3
          ],
          "bi0": [
            10,
            0
          ],
          "optimus": [
            7,
            3
          ],
          "night-emea": [
            4,
            2
          ],
          "bonkashi": [
            5,
            0
          ],
          "angel-emea": [
            6,
            0
          ],
          "sky": [
            3,
            1
          ]
        }
      }
    ]
  },
  {
    "region": "EMEA",
    "start": "2026-11-29T14:00:00Z",
    "a": "XTC",
    "b": "NIP",
    "winner": "XTC",
    "url": "https://pcmt.gg/events/s2-emea/xtc-vs-nip-s2-playoffs-2026-11-29",
    "stats": {
      "~k 9": [
        36,
        21,
        16,
        7,
        270,
        87,
        186.3,
        1.417
      ],
      "zidin": [
        37,
        17,
        18,
        1,
        246,
        81,
        147.9,
        1.378
      ],
      "sinderinho": [
        30,
        24,
        14,
        9,
        232,
        81,
        168.9,
        1.22
      ],
      "riyako": [
        28,
        22,
        9,
        2,
        190,
        76,
        122.2,
        1.05
      ],
      "yessi": [
        26,
        28,
        14,
        5,
        208,
        81,
        140.3,
        1.043
      ],
      "kai": [
        36,
        32,
        10,
        7,
        292,
        81,
        196.7,
        1.26
      ],
      "pandyro": [
        25,
        34,
        6,
        4,
        195,
        65,
        126.8,
        0.824
      ],
      "sb": [
        21,
        32,
        11,
        0,
        174,
        65,
        118.4,
        0.798
      ],
      "jinno": [
        13,
        29,
        11,
        2,
        128,
        57,
        97.3,
        0.636
      ],
      "goofy": [
        17,
        30,
        7,
        0,
        122,
        54,
        89.2,
        0.63
      ]
    },
    "maps": [
      {
        "map": "Summit",
        "a": 13,
        "b": 4,
        "k": {
          "~k 9": 18,
          "sinderinho": 15,
          "zidin": 13,
          "yessi": 12,
          "riyako": 14,
          "kai": 20,
          "sb": 10,
          "pandyro": 10,
          "goofy": 7,
          "jinno": 4
        },
        "s": {
          "~k 9": [
            9,
            4
          ],
          "sinderinho": [
            6,
            3
          ],
          "zidin": [
            9,
            1
          ],
          "yessi": [
            6,
            3
          ],
          "riyako": [
            3,
            0
          ],
          "kai": [
            4,
            5
          ],
          "sb": [
            7,
            0
          ],
          "pandyro": [
            1,
            1
          ],
          "goofy": [
            4,
            0
          ],
          "jinno": [
            6,
            0
          ]
        }
      },
      {
        "map": "Haven",
        "a": 13,
        "b": 7,
        "k": {
          "zidin": 24,
          "~k 9": 18,
          "sinderinho": 15,
          "riyako": 14,
          "yessi": 14,
          "kai": 16,
          "pandyro": 15,
          "jinno": 9,
          "sb": 11,
          "goofy": 10
        },
        "s": {
          "zidin": [
            9,
            0
          ],
          "~k 9": [
            7,
            3
          ],
          "sinderinho": [
            8,
            6
          ],
          "riyako": [
            6,
            2
          ],
          "yessi": [
            8,
            2
          ],
          "kai": [
            6,
            2
          ],
          "pandyro": [
            5,
            3
          ],
          "jinno": [
            5,
            2
          ],
          "sb": [
            4,
            0
          ],
          "goofy": [
            3,
            0
          ]
        }
      }
    ]
  },
  {
    "region": "NA",
    "start": "2026-11-29T22:00:00Z",
    "a": "DRX",
    "b": "NRG",
    "winner": "NRG",
    "url": "https://pcmt.gg/events/s4-na/drx-vs-nrg-s4-group-c-2026-11-29",
    "stats": {
      "cooleo-s4": [
        50,
        49,
        12,
        8,
        243,
        64,
        159.7,
        1.046
      ],
      "woup-s4": [
        39,
        46,
        24,
        7,
        201,
        64,
        137,
        0.956
      ],
      "twon-s4": [
        38,
        44,
        17,
        4,
        194,
        70,
        125.9,
        0.922
      ],
      "derpina-s4": [
        34,
        47,
        13,
        11,
        163,
        70,
        109.2,
        0.806
      ],
      "rudra-s4": [
        30,
        46,
        15,
        4,
        145,
        63,
        89.7,
        0.714
      ],
      "blitz-s4": [
        69,
        34,
        14,
        8,
        310,
        80,
        199.3,
        1.488
      ],
      "darshan-s4": [
        43,
        39,
        22,
        1,
        213,
        80,
        130.7,
        1.068
      ],
      "valentia-s4": [
        36,
        34,
        18,
        3,
        166,
        66,
        116,
        0.946
      ],
      "dorito-s4": [
        49,
        43,
        20,
        7,
        244,
        73,
        163,
        1.147
      ],
      "hades-s4": [
        35,
        41,
        21,
        6,
        162,
        68,
        100,
        0.862
      ]
    },
    "maps": [
      {
        "map": "Corrode",
        "a": 4,
        "b": 13,
        "k": {
          "woup-s4": 11,
          "cooleo-s4": 13,
          "twon-s4": 10,
          "rudra-s4": 10,
          "derpina-s4": 8,
          "valentia-s4": 19,
          "blitz-s4": 18,
          "darshan-s4": 11,
          "dorito-s4": 13,
          "hades-s4": 11
        },
        "s": {
          "woup-s4": [
            10,
            3
          ],
          "cooleo-s4": [
            5,
            2
          ],
          "twon-s4": [
            5,
            2
          ],
          "rudra-s4": [
            2,
            0
          ],
          "derpina-s4": [
            5,
            1
          ],
          "valentia-s4": [
            6,
            2
          ],
          "blitz-s4": [
            5,
            4
          ],
          "darshan-s4": [
            7,
            0
          ],
          "dorito-s4": [
            6,
            1
          ],
          "hades-s4": [
            9,
            2
          ]
        }
      },
      {
        "map": "Sunset",
        "a": 13,
        "b": 10,
        "k": {
          "woup-s4": 21,
          "twon-s4": 18,
          "derpina-s4": 18,
          "cooleo-s4": 19,
          "rudra-s4": 16,
          "darshan-s4": 26,
          "blitz-s4": 24,
          "valentia-s4": 8,
          "dorito-s4": 17,
          "hades-s4": 6
        },
        "s": {
          "woup-s4": [
            9,
            3
          ],
          "twon-s4": [
            9,
            1
          ],
          "derpina-s4": [
            7,
            7
          ],
          "cooleo-s4": [
            5,
            2
          ],
          "rudra-s4": [
            10,
            3
          ],
          "darshan-s4": [
            7,
            0
          ],
          "blitz-s4": [
            2,
            3
          ],
          "valentia-s4": [
            5,
            0
          ],
          "dorito-s4": [
            11,
            2
          ],
          "hades-s4": [
            4,
            2
          ]
        }
      },
      {
        "map": "Bind",
        "a": 6,
        "b": 13,
        "k": {
          "cooleo-s4": 18,
          "twon-s4": 10,
          "woup-s4": 7,
          "derpina-s4": 8,
          "rudra-s4": 4,
          "blitz-s4": 27,
          "valentia-s4": 9,
          "darshan-s4": 6,
          "dorito-s4": 19,
          "hades-s4": 18
        },
        "s": {
          "cooleo-s4": [
            2,
            4
          ],
          "twon-s4": [
            3,
            1
          ],
          "woup-s4": [
            5,
            1
          ],
          "derpina-s4": [
            1,
            3
          ],
          "rudra-s4": [
            3,
            1
          ],
          "blitz-s4": [
            7,
            1
          ],
          "valentia-s4": [
            7,
            1
          ],
          "darshan-s4": [
            8,
            1
          ],
          "dorito-s4": [
            3,
            4
          ],
          "hades-s4": [
            8,
            2
          ]
        }
      }
    ]
  },
  {
    "region": "EMEA",
    "start": "2026-12-02T20:00:00Z",
    "a": "HOT",
    "b": "SOG",
    "winner": "HOT",
    "url": "https://pcmt.gg/events/s2-emea/hot-vs-sog-s2-playoffs-2026-12-02",
    "stats": {
      "shipty": [
        82,
        41,
        14,
        15,
        336,
        77,
        223.6,
        1.54
      ],
      "duck": [
        48,
        44,
        21,
        6,
        207,
        78,
        136.9,
        1.057
      ],
      "bi0": [
        42,
        38,
        32,
        4,
        173,
        77,
        121,
        1.04
      ],
      "tonnoman": [
        38,
        48,
        31,
        7,
        160,
        71,
        104.2,
        0.88
      ],
      "hioz": [
        39,
        52,
        16,
        7,
        169,
        66,
        115,
        0.826
      ],
      "magmoz": [
        52,
        41,
        14,
        3,
        217,
        69,
        136.1,
        1.056
      ],
      "faye": [
        47,
        47,
        21,
        5,
        191,
        68,
        124.3,
        0.967
      ],
      "alet": [
        45,
        55,
        10,
        10,
        185,
        59,
        115.8,
        0.814
      ],
      "charlotte": [
        20,
        53,
        18,
        1,
        94,
        65,
        70.2,
        0.556
      ],
      "k9": [
        59,
        53,
        20,
        10,
        272,
        72,
        183.3,
        1.183
      ]
    },
    "maps": [
      {
        "map": "Haven",
        "a": 16,
        "b": 14,
        "k": {
          "shipty": 37,
          "duck": 22,
          "tonnoman": 21,
          "bi0": 12,
          "hioz": 16,
          "magmoz": 26,
          "faye": 18,
          "alet": 22,
          "charlotte": 8,
          "k9": 27
        },
        "s": {
          "shipty": [
            6,
            6
          ],
          "duck": [
            12,
            2
          ],
          "tonnoman": [
            14,
            4
          ],
          "bi0": [
            15,
            1
          ],
          "hioz": [
            5,
            1
          ],
          "magmoz": [
            5,
            2
          ],
          "faye": [
            11,
            1
          ],
          "alet": [
            4,
            6
          ],
          "charlotte": [
            8,
            0
          ],
          "k9": [
            8,
            7
          ]
        }
      },
      {
        "map": "Lotus",
        "a": 9,
        "b": 13,
        "k": {
          "shipty": 27,
          "bi0": 16,
          "duck": 12,
          "hioz": 10,
          "tonnoman": 8,
          "alet": 21,
          "faye": 21,
          "magmoz": 10,
          "charlotte": 10,
          "k9": 18
        },
        "s": {
          "shipty": [
            6,
            3
          ],
          "bi0": [
            8,
            2
          ],
          "duck": [
            9,
            1
          ],
          "hioz": [
            4,
            3
          ],
          "tonnoman": [
            8,
            2
          ],
          "alet": [
            5,
            4
          ],
          "faye": [
            4,
            4
          ],
          "magmoz": [
            4,
            1
          ],
          "charlotte": [
            6,
            1
          ],
          "k9": [
            11,
            1
          ]
        }
      },
      {
        "map": "Ascent",
        "a": 13,
        "b": 3,
        "k": {
          "shipty": 18,
          "bi0": 14,
          "hioz": 13,
          "duck": 14,
          "tonnoman": 9,
          "magmoz": 16,
          "faye": 8,
          "charlotte": 2,
          "alet": 2,
          "k9": 14
        },
        "s": {
          "shipty": [
            2,
            6
          ],
          "bi0": [
            9,
            1
          ],
          "hioz": [
            7,
            3
          ],
          "duck": [
            0,
            3
          ],
          "tonnoman": [
            9,
            1
          ],
          "magmoz": [
            5,
            0
          ],
          "faye": [
            6,
            0
          ],
          "charlotte": [
            4,
            0
          ],
          "alet": [
            1,
            0
          ],
          "k9": [
            1,
            2
          ]
        }
      }
    ]
  },
  {
    "region": "EMEA",
    "start": "2026-11-29T20:00:00Z",
    "a": "NATS",
    "b": "SEAL",
    "winner": "SEAL",
    "url": "https://pcmt.gg/events/s2-emea/nats-vs-seal-s2-playoffs-2026-11-29",
    "stats": {
      "denial": [
        63,
        49,
        13,
        7,
        260,
        73,
        163.9,
        1.167
      ],
      "asra": [
        57,
        53,
        14,
        9,
        236,
        65,
        154.9,
        1.052
      ],
      "~syim": [
        41,
        51,
        14,
        5,
        163,
        70,
        99.1,
        0.812
      ],
      "spolen": [
        40,
        50,
        11,
        7,
        160,
        65,
        103.1,
        0.796
      ],
      "reoken": [
        32,
        52,
        27,
        4,
        144,
        70,
        96.7,
        0.771
      ],
      "hmmmdead": [
        65,
        46,
        20,
        7,
        251,
        81,
        163.9,
        1.252
      ],
      "ghrf6": [
        53,
        43,
        36,
        4,
        228,
        80,
        153.2,
        1.197
      ],
      "dovie": [
        61,
        49,
        10,
        15,
        247,
        77,
        154.2,
        1.13
      ],
      "eva": [
        41,
        43,
        31,
        4,
        164,
        73,
        104.8,
        0.942
      ],
      "otaka": [
        34,
        53,
        22,
        7,
        154,
        74,
        105.9,
        0.8
      ]
    },
    "maps": [
      {
        "map": "Ascent",
        "a": 8,
        "b": 13,
        "k": {
          "denial": 26,
          "asra": 19,
          "~syim": 10,
          "reoken": 7,
          "spolen": 9,
          "ghrf6": 19,
          "hmmmdead": 19,
          "eva": 15,
          "dovie": 18,
          "otaka": 12
        },
        "s": {
          "denial": [
            2,
            0
          ],
          "asra": [
            4,
            4
          ],
          "~syim": [
            7,
            0
          ],
          "reoken": [
            9,
            2
          ],
          "spolen": [
            2,
            2
          ],
          "ghrf6": [
            6,
            2
          ],
          "hmmmdead": [
            7,
            0
          ],
          "eva": [
            13,
            1
          ],
          "dovie": [
            4,
            7
          ],
          "otaka": [
            6,
            3
          ]
        }
      },
      {
        "map": "Abyss",
        "a": 13,
        "b": 11,
        "k": {
          "asra": 22,
          "~syim": 19,
          "denial": 18,
          "reoken": 13,
          "spolen": 15,
          "hmmmdead": 26,
          "ghrf6": 16,
          "otaka": 17,
          "dovie": 13,
          "eva": 11
        },
        "s": {
          "asra": [
            4,
            4
          ],
          "~syim": [
            4,
            1
          ],
          "denial": [
            6,
            3
          ],
          "reoken": [
            10,
            2
          ],
          "spolen": [
            3,
            2
          ],
          "hmmmdead": [
            10,
            5
          ],
          "ghrf6": [
            21,
            1
          ],
          "otaka": [
            7,
            2
          ],
          "dovie": [
            6,
            2
          ],
          "eva": [
            9,
            2
          ]
        }
      },
      {
        "map": "Sunset",
        "a": 11,
        "b": 13,
        "k": {
          "denial": 19,
          "spolen": 16,
          "asra": 16,
          "reoken": 12,
          "~syim": 12,
          "dovie": 30,
          "ghrf6": 18,
          "hmmmdead": 20,
          "eva": 15,
          "otaka": 5
        },
        "s": {
          "denial": [
            5,
            4
          ],
          "spolen": [
            6,
            3
          ],
          "asra": [
            6,
            1
          ],
          "reoken": [
            8,
            0
          ],
          "~syim": [
            3,
            4
          ],
          "dovie": [
            0,
            6
          ],
          "ghrf6": [
            9,
            1
          ],
          "hmmmdead": [
            3,
            2
          ],
          "eva": [
            9,
            1
          ],
          "otaka": [
            9,
            2
          ]
        }
      }
    ]
  },
  {
    "region": "NA",
    "start": "2026-12-03T02:00:00Z",
    "a": "WBG",
    "b": "LOUD",
    "winner": "WBG",
    "url": "https://pcmt.gg/events/s4-na/wbg-vs-loud-s4-group-a-2026-12-03",
    "stats": {
      "lucas-s4": [
        46,
        26,
        8,
        5,
        319,
        74,
        220.2,
        1.482
      ],
      "pavel-s4": [
        31,
        26,
        8,
        11,
        231,
        77,
        154.1,
        1.114
      ],
      "caleb-s4": [
        30,
        32,
        14,
        6,
        221,
        74,
        140.6,
        1.026
      ],
      "igneous-s4": [
        21,
        24,
        19,
        1,
        163,
        74,
        114.7,
        0.954
      ],
      "tery-s4": [
        24,
        21,
        11,
        1,
        149,
        74,
        87.8,
        0.915
      ],
      "avi-s4": [
        36,
        28,
        9,
        5,
        258,
        72,
        170.9,
        1.194
      ],
      "tenyaku-s4": [
        24,
        31,
        9,
        6,
        192,
        64,
        125.8,
        0.855
      ],
      "sizeable-s4": [
        23,
        31,
        9,
        2,
        187,
        67,
        117.3,
        0.828
      ],
      "dino-s4": [
        23,
        30,
        16,
        0,
        160,
        59,
        94.4,
        0.799
      ],
      "roro-s4": [
        20,
        32,
        12,
        2,
        150,
        59,
        92.7,
        0.706
      ]
    },
    "maps": [
      {
        "map": "Lotus",
        "a": 13,
        "b": 3,
        "k": {
          "pavel-s4": 20,
          "lucas-s4": 17,
          "caleb-s4": 17,
          "tery-s4": 12,
          "igneous-s4": 8,
          "avi-s4": 13,
          "dino-s4": 12,
          "sizeable-s4": 8,
          "roro-s4": 9,
          "tenyaku-s4": 5
        },
        "s": {
          "pavel-s4": [
            3,
            6
          ],
          "lucas-s4": [
            4,
            1
          ],
          "caleb-s4": [
            5,
            3
          ],
          "tery-s4": [
            8,
            1
          ],
          "igneous-s4": [
            11,
            1
          ],
          "avi-s4": [
            5,
            3
          ],
          "dino-s4": [
            3,
            0
          ],
          "sizeable-s4": [
            7,
            0
          ],
          "roro-s4": [
            5,
            1
          ],
          "tenyaku-s4": [
            3,
            0
          ]
        }
      },
      {
        "map": "Abyss",
        "a": 13,
        "b": 10,
        "k": {
          "lucas-s4": 29,
          "igneous-s4": 13,
          "caleb-s4": 13,
          "tery-s4": 12,
          "pavel-s4": 11,
          "avi-s4": 23,
          "tenyaku-s4": 19,
          "sizeable-s4": 15,
          "dino-s4": 11,
          "roro-s4": 11
        },
        "s": {
          "lucas-s4": [
            4,
            4
          ],
          "igneous-s4": [
            8,
            0
          ],
          "caleb-s4": [
            9,
            3
          ],
          "tery-s4": [
            3,
            0
          ],
          "pavel-s4": [
            5,
            5
          ],
          "avi-s4": [
            4,
            2
          ],
          "tenyaku-s4": [
            6,
            6
          ],
          "sizeable-s4": [
            2,
            2
          ],
          "dino-s4": [
            13,
            0
          ],
          "roro-s4": [
            7,
            1
          ]
        }
      }
    ]
  },
  {
    "region": "NA",
    "start": "2026-12-02T23:30:00Z",
    "a": "PRX",
    "b": "DRX",
    "winner": "PRX",
    "url": "https://pcmt.gg/events/s4-na/prx-vs-drx-s4-group-c-2026-12-02",
    "stats": {
      "crocman-s4": [
        67,
        42,
        16,
        9,
        274,
        80,
        174.5,
        1.318
      ],
      "jaden-s4": [
        60,
        45,
        22,
        9,
        264,
        80,
        166.1,
        1.24
      ],
      "toastemup-s4": [
        56,
        49,
        19,
        8,
        244,
        70,
        166.1,
        1.137
      ],
      "tawn-s4": [
        47,
        47,
        17,
        7,
        193,
        70,
        131.6,
        0.982
      ],
      "hankyjanky-s4": [
        37,
        37,
        32,
        2,
        152,
        79,
        98.5,
        0.962
      ],
      "cooleo-s4": [
        75,
        54,
        14,
        14,
        306,
        70,
        193.7,
        1.313
      ],
      "woup-s4": [
        44,
        52,
        29,
        8,
        197,
        67,
        131.2,
        0.955
      ],
      "twon-s4": [
        42,
        54,
        11,
        2,
        179,
        62,
        118.5,
        0.817
      ],
      "rudra-s4": [
        29,
        49,
        25,
        3,
        134,
        59,
        91.6,
        0.714
      ],
      "derpina-s4": [
        30,
        58,
        17,
        4,
        127,
        62,
        86,
        0.631
      ]
    },
    "maps": [
      {
        "map": "Abyss",
        "a": 6,
        "b": 13,
        "k": {
          "toastemup-s4": 19,
          "crocman-s4": 14,
          "tawn-s4": 13,
          "jaden-s4": 11,
          "hankyjanky-s4": 9,
          "cooleo-s4": 25,
          "woup-s4": 18,
          "twon-s4": 19,
          "derpina-s4": 11,
          "rudra-s4": 5
        },
        "s": {
          "toastemup-s4": [
            5,
            3
          ],
          "crocman-s4": [
            5,
            1
          ],
          "tawn-s4": [
            6,
            2
          ],
          "jaden-s4": [
            6,
            3
          ],
          "hankyjanky-s4": [
            8,
            1
          ],
          "cooleo-s4": [
            5,
            5
          ],
          "woup-s4": [
            10,
            2
          ],
          "twon-s4": [
            4,
            0
          ],
          "derpina-s4": [
            6,
            2
          ],
          "rudra-s4": [
            7,
            0
          ]
        }
      },
      {
        "map": "Sunset",
        "a": 15,
        "b": 13,
        "k": {
          "jaden-s4": 29,
          "crocman-s4": 26,
          "toastemup-s4": 26,
          "tawn-s4": 22,
          "hankyjanky-s4": 16,
          "cooleo-s4": 31,
          "rudra-s4": 15,
          "woup-s4": 15,
          "derpina-s4": 14,
          "twon-s4": 13
        },
        "s": {
          "jaden-s4": [
            11,
            2
          ],
          "crocman-s4": [
            9,
            7
          ],
          "toastemup-s4": [
            9,
            4
          ],
          "tawn-s4": [
            9,
            3
          ],
          "hankyjanky-s4": [
            16,
            1
          ],
          "cooleo-s4": [
            6,
            3
          ],
          "rudra-s4": [
            12,
            2
          ],
          "woup-s4": [
            14,
            3
          ],
          "derpina-s4": [
            9,
            2
          ],
          "twon-s4": [
            5,
            1
          ]
        }
      },
      {
        "map": "Bind",
        "a": 13,
        "b": 6,
        "k": {
          "crocman-s4": 27,
          "jaden-s4": 20,
          "hankyjanky-s4": 12,
          "tawn-s4": 12,
          "toastemup-s4": 11,
          "cooleo-s4": 19,
          "woup-s4": 11,
          "rudra-s4": 9,
          "twon-s4": 10,
          "derpina-s4": 5
        },
        "s": {
          "crocman-s4": [
            2,
            1
          ],
          "jaden-s4": [
            5,
            4
          ],
          "hankyjanky-s4": [
            8,
            0
          ],
          "tawn-s4": [
            2,
            2
          ],
          "toastemup-s4": [
            5,
            1
          ],
          "cooleo-s4": [
            3,
            6
          ],
          "woup-s4": [
            5,
            3
          ],
          "rudra-s4": [
            6,
            1
          ],
          "twon-s4": [
            2,
            1
          ],
          "derpina-s4": [
            2,
            0
          ]
        }
      }
    ]
  },
  {
    "region": "NA",
    "start": "2026-12-03T21:00:00Z",
    "a": "GENG",
    "b": "XLG",
    "winner": "GENG",
    "url": "https://pcmt.gg/events/s4-na/geng-vs-xlg-s4-group-d-2026-12-03",
    "stats": {
      "derpid-s4": [
        54,
        45,
        14,
        12,
        264,
        73,
        168.2,
        1.166
      ],
      "~apple": [
        49,
        39,
        15,
        1,
        215,
        75,
        146.5,
        1.118
      ],
      "timothy-s4": [
        44,
        42,
        30,
        9,
        214,
        72,
        134.9,
        1.069
      ],
      "krspy-s4": [
        45,
        43,
        15,
        7,
        209,
        72,
        130.4,
        1.002
      ],
      "abstracq-s4": [
        37,
        49,
        20,
        6,
        188,
        68,
        126.8,
        0.885
      ],
      "night-s4": [
        53,
        46,
        24,
        9,
        258,
        82,
        169.5,
        1.217
      ],
      "skye-s4": [
        55,
        44,
        16,
        5,
        252,
        68,
        166.6,
        1.17
      ],
      "ender-s4": [
        43,
        47,
        14,
        8,
        216,
        63,
        140.5,
        0.95
      ],
      "longclaw-s4": [
        36,
        43,
        19,
        1,
        179,
        72,
        121.6,
        0.913
      ],
      "nova-s4": [
        31,
        49,
        21,
        2,
        147,
        67,
        92,
        0.742
      ]
    },
    "maps": [
      {
        "map": "Sunset",
        "a": 13,
        "b": 7,
        "k": {
          "timothy-s4": 22,
          "~apple": 18,
          "derpid-s4": 17,
          "krspy-s4": 16,
          "abstracq-s4": 11,
          "night-s4": 18,
          "longclaw-s4": 14,
          "skye-s4": 13,
          "ender-s4": 9,
          "nova-s4": 11
        },
        "s": {
          "timothy-s4": [
            6,
            5
          ],
          "~apple": [
            2,
            0
          ],
          "derpid-s4": [
            5,
            4
          ],
          "krspy-s4": [
            4,
            3
          ],
          "abstracq-s4": [
            9,
            2
          ],
          "night-s4": [
            8,
            1
          ],
          "longclaw-s4": [
            7,
            0
          ],
          "skye-s4": [
            8,
            0
          ],
          "ender-s4": [
            2,
            3
          ],
          "nova-s4": [
            4,
            2
          ]
        }
      },
      {
        "map": "Lotus",
        "a": 7,
        "b": 13,
        "k": {
          "derpid-s4": 17,
          "abstracq-s4": 15,
          "~apple": 12,
          "krspy-s4": 12,
          "timothy-s4": 10,
          "ender-s4": 27,
          "night-s4": 19,
          "skye-s4": 16,
          "longclaw-s4": 8,
          "nova-s4": 14
        },
        "s": {
          "derpid-s4": [
            5,
            2
          ],
          "abstracq-s4": [
            4,
            2
          ],
          "~apple": [
            10,
            1
          ],
          "krspy-s4": [
            4,
            3
          ],
          "timothy-s4": [
            6,
            2
          ],
          "ender-s4": [
            9,
            5
          ],
          "night-s4": [
            7,
            3
          ],
          "skye-s4": [
            3,
            2
          ],
          "longclaw-s4": [
            5,
            0
          ],
          "nova-s4": [
            5,
            0
          ]
        }
      },
      {
        "map": "Summit",
        "a": 13,
        "b": 7,
        "k": {
          "derpid-s4": 20,
          "~apple": 19,
          "krspy-s4": 17,
          "timothy-s4": 12,
          "abstracq-s4": 11,
          "skye-s4": 26,
          "night-s4": 16,
          "longclaw-s4": 14,
          "ender-s4": 7,
          "nova-s4": 6
        },
        "s": {
          "derpid-s4": [
            4,
            6
          ],
          "~apple": [
            3,
            0
          ],
          "krspy-s4": [
            7,
            1
          ],
          "timothy-s4": [
            18,
            2
          ],
          "abstracq-s4": [
            7,
            2
          ],
          "skye-s4": [
            5,
            3
          ],
          "night-s4": [
            9,
            5
          ],
          "longclaw-s4": [
            7,
            1
          ],
          "ender-s4": [
            3,
            0
          ],
          "nova-s4": [
            12,
            0
          ]
        }
      }
    ]
  },
  {
    "region": "EMEA",
    "start": "2026-12-09T19:30:00Z",
    "a": "HOT",
    "b": "SEAL",
    "winner": "HOT",
    "url": "https://pcmt.gg/events/s2-emea/hot-vs-seal-s2-playoffs-2026-12-09",
    "stats": {
      "shipty": [
        36,
        20,
        13,
        8,
        279,
        84,
        184.2,
        1.396
      ],
      "tonnoman": [
        35,
        19,
        17,
        7,
        251,
        87,
        157.1,
        1.359
      ],
      "duck": [
        36,
        20,
        9,
        2,
        252,
        76,
        168.7,
        1.308
      ],
      "~magmoz": [
        25,
        16,
        17,
        6,
        195,
        84,
        135.3,
        1.183
      ],
      "hioz": [
        22,
        23,
        14,
        1,
        174,
        70,
        121.3,
        0.961
      ],
      "ghrf6": [
        25,
        29,
        8,
        3,
        212,
        62,
        129,
        0.891
      ],
      "eva": [
        18,
        32,
        16,
        1,
        159,
        65,
        101.7,
        0.742
      ],
      "otaka": [
        20,
        30,
        9,
        4,
        161,
        57,
        102.4,
        0.729
      ],
      "hmmmdead": [
        20,
        30,
        7,
        1,
        167,
        54,
        105.9,
        0.716
      ],
      "dovie": [
        15,
        33,
        0,
        4,
        118,
        32,
        75.2,
        0.419
      ]
    },
    "maps": [
      {
        "map": "Ascent",
        "a": 13,
        "b": 7,
        "k": {
          "tonnoman": 23,
          "shipty": 17,
          "~magmoz": 14,
          "duck": 15,
          "hioz": 11,
          "ghrf6": 15,
          "otaka": 13,
          "eva": 11,
          "hmmmdead": 10,
          "dovie": 6
        },
        "s": {
          "tonnoman": [
            8,
            4
          ],
          "shipty": [
            9,
            4
          ],
          "~magmoz": [
            9,
            2
          ],
          "duck": [
            6,
            0
          ],
          "hioz": [
            6,
            1
          ],
          "ghrf6": [
            5,
            2
          ],
          "otaka": [
            5,
            3
          ],
          "eva": [
            8,
            1
          ],
          "hmmmdead": [
            3,
            1
          ],
          "dovie": [
            0,
            2
          ]
        }
      },
      {
        "map": "Haven",
        "a": 13,
        "b": 4,
        "k": {
          "duck": 21,
          "shipty": 19,
          "~magmoz": 11,
          "tonnoman": 12,
          "hioz": 11,
          "hmmmdead": 10,
          "eva": 7,
          "ghrf6": 10,
          "otaka": 7,
          "dovie": 9
        },
        "s": {
          "duck": [
            3,
            2
          ],
          "shipty": [
            4,
            4
          ],
          "~magmoz": [
            8,
            4
          ],
          "tonnoman": [
            9,
            3
          ],
          "hioz": [
            8,
            0
          ],
          "hmmmdead": [
            4,
            0
          ],
          "eva": [
            8,
            0
          ],
          "ghrf6": [
            3,
            1
          ],
          "otaka": [
            4,
            1
          ],
          "dovie": [
            0,
            2
          ]
        }
      }
    ]
  },
  {
    "region": "NA",
    "start": "2026-12-11T03:00:00Z",
    "a": "FNC",
    "b": "SRG",
    "winner": "SRG",
    "url": "https://pcmt.gg/events/s4-na/fnc-vs-srg-s4-group-a-2026-12-11",
    "stats": {
      "claps-s4": [
        71,
        59,
        30,
        7,
        275,
        83,
        178.8,
        1.289
      ],
      "psyclone-s4": [
        56,
        50,
        10,
        18,
        229,
        67,
        145.8,
        1.03
      ],
      "~teklo": [
        33,
        34,
        12,
        6,
        176,
        71,
        117.2,
        0.928
      ],
      "radical-s4": [
        44,
        54,
        21,
        8,
        187,
        79,
        118.1,
        0.914
      ],
      "nameless-s4": [
        30,
        54,
        30,
        3,
        133,
        69,
        94.9,
        0.745
      ],
      "sylos-s4": [
        10,
        15,
        3,
        0,
        145,
        58,
        99.2,
        0.706
      ],
      "pumpkin-s4": [
        69,
        40,
        24,
        3,
        275,
        80,
        184,
        1.376
      ],
      "colt-s4": [
        68,
        53,
        14,
        16,
        271,
        70,
        177.5,
        1.207
      ],
      "pietamoon-s4": [
        53,
        48,
        27,
        4,
        213,
        76,
        153.1,
        1.12
      ],
      "platinum-s4": [
        50,
        50,
        22,
        4,
        202,
        64,
        130.3,
        0.975
      ],
      "paul-s4": [
        25,
        53,
        25,
        1,
        113,
        67,
        75.3,
        0.642
      ]
    },
    "maps": [
      {
        "map": "Sunset",
        "a": 6,
        "b": 13,
        "k": {
          "claps-s4": 23,
          "psyclone-s4": 14,
          "sylos-s4": 10,
          "radical-s4": 8,
          "nameless-s4": 4,
          "pumpkin-s4": 23,
          "colt-s4": 19,
          "pietamoon-s4": 17,
          "paul-s4": 13,
          "platinum-s4": 11
        },
        "s": {
          "claps-s4": [
            6,
            6
          ],
          "psyclone-s4": [
            3,
            5
          ],
          "sylos-s4": [
            3,
            0
          ],
          "radical-s4": [
            6,
            2
          ],
          "nameless-s4": [
            6,
            1
          ],
          "pumpkin-s4": [
            9,
            1
          ],
          "colt-s4": [
            5,
            3
          ],
          "pietamoon-s4": [
            6,
            1
          ],
          "paul-s4": [
            5,
            0
          ],
          "platinum-s4": [
            4,
            0
          ]
        }
      },
      {
        "map": "Lotus",
        "a": 15,
        "b": 13,
        "k": {
          "claps-s4": 31,
          "psyclone-s4": 25,
          "~teklo": 21,
          "radical-s4": 18,
          "nameless-s4": 12,
          "pumpkin-s4": 29,
          "pietamoon-s4": 19,
          "colt-s4": 25,
          "platinum-s4": 19,
          "paul-s4": 8
        },
        "s": {
          "claps-s4": [
            14,
            1
          ],
          "psyclone-s4": [
            4,
            6
          ],
          "~teklo": [
            8,
            3
          ],
          "radical-s4": [
            9,
            4
          ],
          "nameless-s4": [
            14,
            1
          ],
          "pumpkin-s4": [
            9,
            1
          ],
          "pietamoon-s4": [
            14,
            3
          ],
          "colt-s4": [
            3,
            7
          ],
          "platinum-s4": [
            8,
            2
          ],
          "paul-s4": [
            9,
            0
          ]
        }
      },
      {
        "map": "Haven",
        "a": 10,
        "b": 13,
        "k": {
          "claps-s4": 17,
          "nameless-s4": 14,
          "radical-s4": 18,
          "psyclone-s4": 17,
          "~teklo": 12,
          "colt-s4": 24,
          "platinum-s4": 20,
          "pietamoon-s4": 17,
          "pumpkin-s4": 17,
          "paul-s4": 4
        },
        "s": {
          "claps-s4": [
            10,
            0
          ],
          "nameless-s4": [
            10,
            1
          ],
          "radical-s4": [
            6,
            2
          ],
          "psyclone-s4": [
            3,
            7
          ],
          "~teklo": [
            4,
            3
          ],
          "colt-s4": [
            6,
            6
          ],
          "platinum-s4": [
            10,
            2
          ],
          "pietamoon-s4": [
            7,
            0
          ],
          "pumpkin-s4": [
            6,
            1
          ],
          "paul-s4": [
            11,
            1
          ]
        }
      }
    ]
  },
  {
    "region": "NA",
    "start": "2026-12-11T02:00:00Z",
    "a": "TANK",
    "b": "GENG",
    "winner": "TANK",
    "url": "https://pcmt.gg/events/s4-na/tank-vs-geng-s4-group-d-2026-12-11",
    "stats": {
      "ahsum-s4": [
        47,
        27,
        16,
        1,
        275,
        80,
        173.3,
        1.372
      ],
      "angus-s4": [
        38,
        32,
        12,
        8,
        256,
        78,
        171.3,
        1.182
      ],
      "kaydeg-s4": [
        40,
        32,
        12,
        11,
        245,
        76,
        150,
        1.146
      ],
      "linus-s4": [
        22,
        29,
        25,
        2,
        145,
        80,
        101.8,
        0.915
      ],
      "androobee-s4": [
        30,
        38,
        21,
        2,
        183,
        71,
        110.9,
        0.9
      ],
      "derpid-s4": [
        49,
        32,
        9,
        9,
        312,
        78,
        197.7,
        1.366
      ],
      "abstracq-s4": [
        36,
        34,
        17,
        4,
        238,
        76,
        158,
        1.123
      ],
      "masao-s4": [
        34,
        35,
        13,
        3,
        215,
        71,
        145.5,
        1.024
      ],
      "krspy-s4": [
        22,
        38,
        10,
        3,
        139,
        60,
        88.1,
        0.655
      ],
      "timothy-s4": [
        17,
        38,
        19,
        2,
        118,
        65,
        75,
        0.621
      ]
    },
    "maps": [
      {
        "map": "Summit",
        "a": 13,
        "b": 8,
        "k": {
          "ahsum-s4": 26,
          "kaydeg-s4": 20,
          "linus-s4": 12,
          "angus-s4": 15,
          "androobee-s4": 15,
          "derpid-s4": 26,
          "abstracq-s4": 17,
          "masao-s4": 13,
          "krspy-s4": 10,
          "timothy-s4": 5
        },
        "s": {
          "ahsum-s4": [
            1,
            1
          ],
          "kaydeg-s4": [
            7,
            4
          ],
          "linus-s4": [
            16,
            1
          ],
          "angus-s4": [
            6,
            3
          ],
          "androobee-s4": [
            9,
            1
          ],
          "derpid-s4": [
            4,
            3
          ],
          "abstracq-s4": [
            9,
            2
          ],
          "masao-s4": [
            3,
            3
          ],
          "krspy-s4": [
            4,
            2
          ],
          "timothy-s4": [
            11,
            1
          ]
        }
      },
      {
        "map": "Lotus",
        "a": 13,
        "b": 11,
        "k": {
          "ahsum-s4": 21,
          "angus-s4": 23,
          "kaydeg-s4": 20,
          "androobee-s4": 15,
          "linus-s4": 10,
          "derpid-s4": 23,
          "masao-s4": 21,
          "abstracq-s4": 19,
          "timothy-s4": 12,
          "krspy-s4": 12
        },
        "s": {
          "ahsum-s4": [
            15,
            0
          ],
          "angus-s4": [
            6,
            5
          ],
          "kaydeg-s4": [
            5,
            7
          ],
          "androobee-s4": [
            12,
            1
          ],
          "linus-s4": [
            9,
            1
          ],
          "derpid-s4": [
            5,
            6
          ],
          "masao-s4": [
            10,
            0
          ],
          "abstracq-s4": [
            8,
            2
          ],
          "timothy-s4": [
            8,
            1
          ],
          "krspy-s4": [
            6,
            1
          ]
        }
      }
    ]
  },
  {
    "region": "NA",
    "start": "2026-12-12T01:00:00Z",
    "a": "NBR",
    "b": "NRG",
    "winner": "NRG",
    "url": "https://pcmt.gg/events/s4-na/nbr-vs-nrg-s4-group-c-2026-12-12",
    "stats": {
      "josh-s4": [
        33,
        26,
        14,
        0,
        243,
        69,
        171.6,
        1.197
      ],
      "lore-s4": [
        25,
        31,
        17,
        2,
        197,
        80,
        132.9,
        0.982
      ],
      "platy-s4": [
        26,
        31,
        5,
        7,
        193,
        67,
        126.5,
        0.87
      ],
      "makya-s4": [
        23,
        32,
        11,
        4,
        158,
        72,
        97.1,
        0.794
      ],
      "art-s4": [
        16,
        30,
        4,
        2,
        130,
        49,
        88.5,
        0.583
      ],
      "blitz-s4": [
        42,
        23,
        18,
        8,
        300,
        87,
        185,
        1.47
      ],
      "dorito-s4": [
        35,
        24,
        12,
        9,
        249,
        74,
        164.8,
        1.235
      ],
      "darshan-s4": [
        28,
        25,
        18,
        2,
        186,
        85,
        124.4,
        1.091
      ],
      "~niboos": [
        29,
        24,
        12,
        3,
        207,
        72,
        140.2,
        1.081
      ],
      "valentia-s4": [
        15,
        27,
        7,
        2,
        117,
        64,
        82.5,
        0.653
      ]
    },
    "maps": [
      {
        "map": "Bind",
        "a": 6,
        "b": 13,
        "k": {
          "josh-s4": 16,
          "platy-s4": 17,
          "lore-s4": 12,
          "makya-s4": 10,
          "art-s4": 2,
          "blitz-s4": 20,
          "~niboos": 16,
          "darshan-s4": 16,
          "dorito-s4": 13,
          "valentia-s4": 6
        },
        "s": {
          "josh-s4": [
            6,
            0
          ],
          "platy-s4": [
            2,
            4
          ],
          "lore-s4": [
            10,
            1
          ],
          "makya-s4": [
            5,
            1
          ],
          "art-s4": [
            0,
            1
          ],
          "blitz-s4": [
            9,
            4
          ],
          "~niboos": [
            7,
            1
          ],
          "darshan-s4": [
            8,
            1
          ],
          "dorito-s4": [
            8,
            5
          ],
          "valentia-s4": [
            1,
            1
          ]
        }
      },
      {
        "map": "Sunset",
        "a": 7,
        "b": 13,
        "k": {
          "josh-s4": 17,
          "art-s4": 14,
          "lore-s4": 13,
          "makya-s4": 13,
          "platy-s4": 9,
          "blitz-s4": 22,
          "dorito-s4": 22,
          "darshan-s4": 12,
          "~niboos": 13,
          "valentia-s4": 9
        },
        "s": {
          "josh-s4": [
            8,
            0
          ],
          "art-s4": [
            4,
            1
          ],
          "lore-s4": [
            7,
            1
          ],
          "makya-s4": [
            6,
            3
          ],
          "platy-s4": [
            3,
            3
          ],
          "blitz-s4": [
            9,
            4
          ],
          "dorito-s4": [
            4,
            4
          ],
          "darshan-s4": [
            10,
            1
          ],
          "~niboos": [
            5,
            2
          ],
          "valentia-s4": [
            6,
            1
          ]
        }
      }
    ]
  },
  {
    "region": "NA",
    "start": "2026-12-14T01:00:00Z",
    "a": "EDG",
    "b": "CR",
    "winner": "EDG",
    "url": "https://pcmt.gg/events/s4-na/edg-vs-cr-s4-group-b-2026-12-14",
    "stats": {
      "izz-s4": [
        57,
        24,
        17,
        8,
        398,
        92,
        241,
        1.82
      ],
      "ethan-s4": [
        39,
        31,
        16,
        8,
        288,
        77,
        189,
        1.305
      ],
      "xyn-s4": [
        25,
        24,
        17,
        2,
        175,
        85,
        111.5,
        1.022
      ],
      "dunkn-s4": [
        20,
        25,
        32,
        3,
        150,
        82,
        95,
        0.979
      ],
      "neckolas-s4": [
        20,
        22,
        17,
        2,
        148,
        72,
        102.3,
        0.911
      ],
      "nolan-s4": [
        33,
        31,
        10,
        5,
        252,
        69,
        163.5,
        1.098
      ],
      "jooah-s4": [
        27,
        33,
        18,
        2,
        213,
        80,
        141,
        1.014
      ],
      "apple-s4": [
        34,
        32,
        5,
        7,
        245,
        62,
        146.8,
        1.005
      ],
      "ceiliuir-s4": [
        15,
        30,
        18,
        0,
        127,
        51,
        80.9,
        0.64
      ],
      "nut-s4": [
        17,
        35,
        7,
        2,
        130,
        51,
        82.8,
        0.553
      ]
    },
    "maps": [
      {
        "map": "Lotus",
        "a": 13,
        "b": 4,
        "k": {
          "izz-s4": 27,
          "ethan-s4": 17,
          "neckolas-s4": 10,
          "xyn-s4": 11,
          "dunkn-s4": 7,
          "nolan-s4": 15,
          "jooah-s4": 14,
          "apple-s4": 11,
          "nut-s4": 7,
          "ceiliuir-s4": 3
        },
        "s": {
          "izz-s4": [
            7,
            4
          ],
          "ethan-s4": [
            10,
            3
          ],
          "neckolas-s4": [
            9,
            2
          ],
          "xyn-s4": [
            9,
            1
          ],
          "dunkn-s4": [
            18,
            1
          ],
          "nolan-s4": [
            4,
            3
          ],
          "jooah-s4": [
            6,
            1
          ],
          "apple-s4": [
            3,
            1
          ],
          "nut-s4": [
            4,
            1
          ],
          "ceiliuir-s4": [
            10,
            0
          ]
        }
      },
      {
        "map": "Corrode",
        "a": 13,
        "b": 9,
        "k": {
          "izz-s4": 30,
          "ethan-s4": 22,
          "dunkn-s4": 13,
          "xyn-s4": 14,
          "neckolas-s4": 10,
          "apple-s4": 23,
          "nolan-s4": 18,
          "jooah-s4": 13,
          "ceiliuir-s4": 12,
          "nut-s4": 10
        },
        "s": {
          "izz-s4": [
            10,
            4
          ],
          "ethan-s4": [
            6,
            5
          ],
          "dunkn-s4": [
            14,
            2
          ],
          "xyn-s4": [
            8,
            1
          ],
          "neckolas-s4": [
            8,
            0
          ],
          "apple-s4": [
            2,
            6
          ],
          "nolan-s4": [
            6,
            2
          ],
          "jooah-s4": [
            12,
            1
          ],
          "ceiliuir-s4": [
            8,
            0
          ],
          "nut-s4": [
            3,
            1
          ]
        }
      }
    ]
  },
  {
    "region": "NA",
    "start": "2026-12-14T00:30:00Z",
    "a": "DEI",
    "b": "EDM",
    "winner": "EDM",
    "url": "https://pcmt.gg/events/s4-na/dei-vs-edm-s4-group-b-2026-12-14",
    "stats": {
      "haych-s4": [
        86,
        51,
        21,
        18,
        320,
        73,
        217.5,
        1.453
      ],
      "slow-s4": [
        54,
        54,
        24,
        2,
        194,
        77,
        122.6,
        0.992
      ],
      "snowfall-s4": [
        53,
        59,
        26,
        5,
        191,
        79,
        120.6,
        0.966
      ],
      "lazy-s4": [
        51,
        59,
        27,
        5,
        200,
        69,
        132,
        0.951
      ],
      "teklo-s4": [
        30,
        63,
        20,
        6,
        119,
        60,
        83.7,
        0.609
      ],
      "james-s4": [
        87,
        52,
        38,
        9,
        314,
        75,
        219.5,
        1.518
      ],
      "jaypee-s4": [
        65,
        57,
        28,
        16,
        252,
        75,
        174.3,
        1.191
      ],
      "li-s4": [
        48,
        51,
        19,
        8,
        169,
        71,
        106.5,
        0.895
      ],
      "corina-s4": [
        47,
        61,
        32,
        7,
        176,
        69,
        117.9,
        0.891
      ],
      "hascan-s4": [
        39,
        53,
        26,
        1,
        145,
        66,
        92,
        0.788
      ]
    },
    "maps": [
      {
        "map": "Sunset",
        "a": 18,
        "b": 16,
        "k": {
          "haych-s4": 48,
          "snowfall-s4": 28,
          "slow-s4": 22,
          "lazy-s4": 21,
          "teklo-s4": 17,
          "james-s4": 37,
          "jaypee-s4": 22,
          "corina-s4": 22,
          "li-s4": 22,
          "hascan-s4": 19
        },
        "s": {
          "haych-s4": [
            8,
            13
          ],
          "snowfall-s4": [
            10,
            2
          ],
          "slow-s4": [
            15,
            0
          ],
          "lazy-s4": [
            10,
            1
          ],
          "teklo-s4": [
            8,
            3
          ],
          "james-s4": [
            16,
            3
          ],
          "jaypee-s4": [
            16,
            6
          ],
          "corina-s4": [
            17,
            3
          ],
          "li-s4": [
            14,
            2
          ],
          "hascan-s4": [
            12,
            1
          ]
        }
      },
      {
        "map": "Lotus",
        "a": 6,
        "b": 13,
        "k": {
          "haych-s4": 18,
          "snowfall-s4": 10,
          "slow-s4": 11,
          "lazy-s4": 11,
          "teklo-s4": 8,
          "james-s4": 19,
          "corina-s4": 18,
          "jaypee-s4": 16,
          "li-s4": 15,
          "hascan-s4": 11
        },
        "s": {
          "haych-s4": [
            3,
            3
          ],
          "snowfall-s4": [
            11,
            1
          ],
          "slow-s4": [
            6,
            0
          ],
          "lazy-s4": [
            7,
            1
          ],
          "teklo-s4": [
            5,
            2
          ],
          "james-s4": [
            12,
            2
          ],
          "corina-s4": [
            8,
            3
          ],
          "jaypee-s4": [
            6,
            1
          ],
          "li-s4": [
            1,
            6
          ],
          "hascan-s4": [
            11,
            0
          ]
        }
      },
      {
        "map": "Abyss",
        "a": 11,
        "b": 13,
        "k": {
          "haych-s4": 20,
          "lazy-s4": 19,
          "slow-s4": 21,
          "snowfall-s4": 15,
          "teklo-s4": 5,
          "james-s4": 31,
          "jaypee-s4": 27,
          "li-s4": 11,
          "hascan-s4": 9,
          "corina-s4": 7
        },
        "s": {
          "haych-s4": [
            10,
            2
          ],
          "lazy-s4": [
            10,
            3
          ],
          "slow-s4": [
            3,
            2
          ],
          "snowfall-s4": [
            5,
            2
          ],
          "teklo-s4": [
            7,
            1
          ],
          "james-s4": [
            10,
            4
          ],
          "jaypee-s4": [
            6,
            9
          ],
          "li-s4": [
            4,
            0
          ],
          "hascan-s4": [
            3,
            0
          ],
          "corina-s4": [
            7,
            1
          ]
        }
      }
    ]
  },
  {
    "region": "EMEA",
    "start": "2026-12-16T19:00:00Z",
    "a": "NIP",
    "b": "HOT",
    "winner": "HOT",
    "url": "https://pcmt.gg/events/s2-emea/nip-vs-hot-s2-playoffs-2026-12-16",
    "stats": {
      "kai": [
        114,
        61,
        27,
        20,
        313,
        79,
        197.9,
        1.459
      ],
      "~jamit": [
        100,
        70,
        23,
        13,
        288,
        72,
        194.7,
        1.304
      ],
      "goofy": [
        46,
        64,
        25,
        2,
        149,
        74,
        96.6,
        0.804
      ],
      "~kara": [
        52,
        80,
        31,
        8,
        156,
        69,
        103.6,
        0.778
      ],
      "jinno": [
        41,
        73,
        33,
        1,
        124,
        64,
        84.5,
        0.69
      ],
      "~otaka": [
        5,
        12,
        5,
        0,
        100,
        65,
        79.3,
        0.618
      ],
      "shipty": [
        94,
        75,
        22,
        24,
        261,
        75,
        171.5,
        1.198
      ],
      "tonnoman": [
        84,
        71,
        39,
        9,
        233,
        76,
        143.7,
        1.133
      ],
      "bi0": [
        66,
        68,
        34,
        4,
        188,
        77,
        126,
        0.995
      ],
      "duck": [
        64,
        67,
        32,
        12,
        189,
        71,
        129.3,
        0.973
      ],
      "hioz": [
        52,
        77,
        25,
        7,
        146,
        73,
        103.2,
        0.789
      ]
    },
    "maps": [
      {
        "map": "Ascent",
        "a": 13,
        "b": 7,
        "k": {
          "kai": 29,
          "~jamit": 20,
          "jinno": 13,
          "~kara": 8,
          "goofy": 7,
          "shipty": 18,
          "tonnoman": 15,
          "bi0": 13,
          "hioz": 11,
          "duck": 5
        },
        "s": {
          "kai": [
            4,
            4
          ],
          "~jamit": [
            4,
            3
          ],
          "jinno": [
            10,
            0
          ],
          "~kara": [
            5,
            3
          ],
          "goofy": [
            4,
            0
          ],
          "shipty": [
            3,
            5
          ],
          "tonnoman": [
            7,
            1
          ],
          "bi0": [
            9,
            2
          ],
          "hioz": [
            3,
            1
          ],
          "duck": [
            7,
            1
          ]
        },
        "t": {
          "NIP": [
            "kai",
            "~jamit",
            "jinno",
            "~kara",
            "goofy"
          ],
          "HOT": [
            "shipty",
            "tonnoman",
            "bi0",
            "hioz",
            "duck"
          ]
        }
      },
      {
        "map": "Haven",
        "a": 9,
        "b": 13,
        "k": {
          "~jamit": 20,
          "kai": 18,
          "goofy": 10,
          "jinno": 12,
          "~kara": 10,
          "duck": 27,
          "tonnoman": 23,
          "shipty": 17,
          "bi0": 9,
          "hioz": 9
        },
        "s": {
          "~jamit": [
            6,
            2
          ],
          "kai": [
            3,
            5
          ],
          "goofy": [
            7,
            1
          ],
          "jinno": [
            1,
            0
          ],
          "~kara": [
            5,
            1
          ],
          "duck": [
            9,
            4
          ],
          "tonnoman": [
            13,
            4
          ],
          "shipty": [
            7,
            4
          ],
          "bi0": [
            6,
            0
          ],
          "hioz": [
            2,
            1
          ]
        },
        "t": {
          "NIP": [
            "~jamit",
            "kai",
            "goofy",
            "jinno",
            "~kara"
          ],
          "HOT": [
            "duck",
            "tonnoman",
            "shipty",
            "bi0",
            "hioz"
          ]
        }
      },
      {
        "map": "Sunset",
        "a": 13,
        "b": 5,
        "k": {
          "kai": 28,
          "~jamit": 18,
          "goofy": 14,
          "~kara": 14,
          "jinno": 5,
          "duck": 16,
          "hioz": 11,
          "bi0": 12,
          "tonnoman": 8,
          "shipty": 9
        },
        "s": {
          "kai": [
            7,
            5
          ],
          "~jamit": [
            9,
            0
          ],
          "goofy": [
            6,
            0
          ],
          "~kara": [
            6,
            1
          ],
          "jinno": [
            5,
            0
          ],
          "duck": [
            3,
            3
          ],
          "hioz": [
            7,
            2
          ],
          "bi0": [
            4,
            1
          ],
          "tonnoman": [
            10,
            0
          ],
          "shipty": [
            2,
            6
          ]
        },
        "t": {
          "NIP": [
            "kai",
            "~jamit",
            "goofy",
            "~kara",
            "jinno"
          ],
          "HOT": [
            "duck",
            "hioz",
            "bi0",
            "tonnoman",
            "shipty"
          ]
        }
      },
      {
        "map": "Split",
        "a": 7,
        "b": 13,
        "k": {
          "~jamit": 21,
          "kai": 15,
          "goofy": 15,
          "~kara": 9,
          "jinno": 6,
          "shipty": 24,
          "bi0": 15,
          "tonnoman": 16,
          "duck": 11,
          "hioz": 12
        },
        "s": {
          "~jamit": [
            2,
            5
          ],
          "kai": [
            6,
            2
          ],
          "goofy": [
            7,
            1
          ],
          "~kara": [
            10,
            1
          ],
          "jinno": [
            3,
            0
          ],
          "shipty": [
            2,
            3
          ],
          "bi0": [
            10,
            1
          ],
          "tonnoman": [
            1,
            3
          ],
          "duck": [
            8,
            3
          ],
          "hioz": [
            4,
            1
          ]
        },
        "t": {
          "NIP": [
            "~jamit",
            "kai",
            "goofy",
            "~kara",
            "jinno"
          ],
          "HOT": [
            "shipty",
            "bi0",
            "tonnoman",
            "duck",
            "hioz"
          ]
        }
      },
      {
        "map": "Summit",
        "a": 7,
        "b": 13,
        "k": {
          "kai": 24,
          "~jamit": 21,
          "~kara": 11,
          "~otaka": 5,
          "jinno": 5,
          "goofy": 0,
          "shipty": 26,
          "tonnoman": 22,
          "bi0": 17,
          "hioz": 9,
          "duck": 5
        },
        "s": {
          "kai": [
            7,
            4
          ],
          "~jamit": [
            2,
            3
          ],
          "~kara": [
            5,
            2
          ],
          "~otaka": [
            5,
            0
          ],
          "jinno": [
            14,
            1
          ],
          "goofy": [
            1,
            0
          ],
          "shipty": [
            8,
            6
          ],
          "tonnoman": [
            8,
            1
          ],
          "bi0": [
            5,
            0
          ],
          "hioz": [
            9,
            2
          ],
          "duck": [
            5,
            1
          ]
        },
        "t": {
          "NIP": [
            "kai",
            "~jamit",
            "~kara",
            "~otaka",
            "jinno",
            "goofy"
          ],
          "HOT": [
            "shipty",
            "tonnoman",
            "bi0",
            "hioz",
            "duck"
          ]
        }
      }
    ]
  },
  {
    "region": "NA",
    "start": "2026-12-20T02:30:00Z",
    "a": "DEI",
    "b": "EDG",
    "winner": "EDG",
    "url": "https://pcmt.gg/events/s4-na/dei-vs-edg-s4-group-b-2026-12-20",
    "stats": {
      "haych-s4": [
        63,
        44,
        16,
        15,
        294,
        79,
        188.2,
        1.317
      ],
      "lazy-s4": [
        48,
        48,
        25,
        3,
        211,
        75,
        146.4,
        1.072
      ],
      "snowfall-s4": [
        46,
        47,
        20,
        6,
        205,
        65,
        140.7,
        0.999
      ],
      "teklo-s4": [
        42,
        49,
        23,
        9,
        201,
        72,
        132,
        0.96
      ],
      "slow-s4": [
        27,
        43,
        16,
        2,
        127,
        68,
        85.1,
        0.718
      ],
      "izz-s4": [
        67,
        52,
        25,
        11,
        308,
        78,
        189.6,
        1.328
      ],
      "ethan-s4": [
        57,
        45,
        19,
        8,
        260,
        76,
        180.7,
        1.24
      ],
      "neckolas-s4": [
        36,
        42,
        25,
        3,
        168,
        78,
        108.1,
        0.923
      ],
      "xyn-s4": [
        34,
        47,
        34,
        5,
        168,
        70,
        109.9,
        0.884
      ],
      "dunkn-s4": [
        36,
        40,
        25,
        1,
        147,
        75,
        81.6,
        0.861
      ]
    },
    "maps": [
      {
        "map": "Corrode",
        "a": 13,
        "b": 3,
        "k": {
          "snowfall-s4": 21,
          "haych-s4": 18,
          "lazy-s4": 16,
          "teklo-s4": 15,
          "slow-s4": 6,
          "izz-s4": 18,
          "neckolas-s4": 9,
          "dunkn-s4": 11,
          "ethan-s4": 10,
          "xyn-s4": 4
        },
        "s": {
          "snowfall-s4": [
            4,
            4
          ],
          "haych-s4": [
            5,
            3
          ],
          "lazy-s4": [
            8,
            1
          ],
          "teklo-s4": [
            9,
            4
          ],
          "slow-s4": [
            5,
            0
          ],
          "izz-s4": [
            6,
            2
          ],
          "neckolas-s4": [
            8,
            0
          ],
          "dunkn-s4": [
            7,
            0
          ],
          "ethan-s4": [
            2,
            1
          ],
          "xyn-s4": [
            8,
            1
          ]
        },
        "t": {
          "DEI": [
            "snowfall-s4",
            "haych-s4",
            "lazy-s4",
            "teklo-s4",
            "slow-s4"
          ],
          "EDG": [
            "izz-s4",
            "neckolas-s4",
            "dunkn-s4",
            "ethan-s4",
            "xyn-s4"
          ]
        }
      },
      {
        "map": "Lotus",
        "a": 12,
        "b": 14,
        "k": {
          "haych-s4": 23,
          "lazy-s4": 22,
          "teklo-s4": 19,
          "snowfall-s4": 16,
          "slow-s4": 13,
          "izz-s4": 25,
          "ethan-s4": 24,
          "xyn-s4": 20,
          "neckolas-s4": 16,
          "dunkn-s4": 15
        },
        "s": {
          "haych-s4": [
            10,
            8
          ],
          "lazy-s4": [
            7,
            1
          ],
          "teklo-s4": [
            8,
            4
          ],
          "snowfall-s4": [
            9,
            1
          ],
          "slow-s4": [
            8,
            1
          ],
          "izz-s4": [
            11,
            3
          ],
          "ethan-s4": [
            7,
            5
          ],
          "xyn-s4": [
            10,
            2
          ],
          "neckolas-s4": [
            12,
            0
          ],
          "dunkn-s4": [
            6,
            1
          ]
        },
        "t": {
          "DEI": [
            "haych-s4",
            "lazy-s4",
            "teklo-s4",
            "snowfall-s4",
            "slow-s4"
          ],
          "EDG": [
            "izz-s4",
            "ethan-s4",
            "xyn-s4",
            "neckolas-s4",
            "dunkn-s4"
          ]
        }
      },
      {
        "map": "Summit",
        "a": 8,
        "b": 13,
        "k": {
          "haych-s4": 22,
          "lazy-s4": 10,
          "slow-s4": 8,
          "snowfall-s4": 9,
          "teklo-s4": 8,
          "ethan-s4": 23,
          "izz-s4": 24,
          "xyn-s4": 10,
          "dunkn-s4": 10,
          "neckolas-s4": 11
        },
        "s": {
          "haych-s4": [
            1,
            4
          ],
          "lazy-s4": [
            10,
            1
          ],
          "slow-s4": [
            3,
            1
          ],
          "snowfall-s4": [
            7,
            1
          ],
          "teklo-s4": [
            6,
            1
          ],
          "ethan-s4": [
            10,
            2
          ],
          "izz-s4": [
            8,
            6
          ],
          "xyn-s4": [
            16,
            2
          ],
          "dunkn-s4": [
            12,
            0
          ],
          "neckolas-s4": [
            5,
            3
          ]
        },
        "t": {
          "DEI": [
            "haych-s4",
            "lazy-s4",
            "slow-s4",
            "snowfall-s4",
            "teklo-s4"
          ],
          "EDG": [
            "ethan-s4",
            "izz-s4",
            "xyn-s4",
            "dunkn-s4",
            "neckolas-s4"
          ]
        }
      }
    ]
  },
  {
    "region": "NA",
    "start": "2026-12-20T03:00:00Z",
    "a": "BLG",
    "b": "XLG",
    "winner": "BLG",
    "url": "https://pcmt.gg/events/s4-na/blg-vs-xlg-s4-group-d-2026-12-20",
    "stats": {
      "stingray-s4": [
        80,
        54,
        17,
        11,
        328,
        77,
        227.8,
        1.457
      ],
      "phuzzy-s4": [
        62,
        41,
        7,
        18,
        242,
        70,
        151.4,
        1.149
      ],
      "amara-s4": [
        47,
        45,
        24,
        9,
        192,
        77,
        128.2,
        1.025
      ],
      "asher-s4": [
        39,
        43,
        24,
        3,
        159,
        73,
        109.6,
        0.915
      ],
      "caesparz-s4": [
        36,
        46,
        27,
        3,
        159,
        74,
        107.5,
        0.881
      ],
      "night-s4": [
        58,
        53,
        21,
        8,
        238,
        70,
        157.9,
        1.104
      ],
      "nova-s4": [
        45,
        55,
        22,
        4,
        197,
        71,
        126.7,
        0.918
      ],
      "longclaw-s4": [
        43,
        49,
        23,
        3,
        171,
        71,
        113.6,
        0.911
      ],
      "skye-s4": [
        49,
        51,
        11,
        5,
        198,
        59,
        126.6,
        0.902
      ],
      "ender-s4": [
        34,
        56,
        17,
        5,
        153,
        59,
        102.3,
        0.711
      ]
    },
    "maps": [
      {
        "map": "Lotus",
        "a": 12,
        "b": 14,
        "k": {
          "stingray-s4": 27,
          "amara-s4": 22,
          "asher-s4": 15,
          "phuzzy-s4": 18,
          "caesparz-s4": 10,
          "night-s4": 21,
          "nova-s4": 17,
          "ender-s4": 20,
          "longclaw-s4": 16,
          "skye-s4": 16
        },
        "s": {
          "stingray-s4": [
            7,
            2
          ],
          "amara-s4": [
            8,
            5
          ],
          "asher-s4": [
            12,
            1
          ],
          "phuzzy-s4": [
            4,
            6
          ],
          "caesparz-s4": [
            14,
            0
          ],
          "night-s4": [
            9,
            4
          ],
          "nova-s4": [
            10,
            1
          ],
          "ender-s4": [
            4,
            4
          ],
          "longclaw-s4": [
            9,
            3
          ],
          "skye-s4": [
            4,
            0
          ]
        },
        "t": {
          "BLG": [
            "stingray-s4",
            "amara-s4",
            "asher-s4",
            "phuzzy-s4",
            "caesparz-s4"
          ],
          "XLG": [
            "night-s4",
            "nova-s4",
            "ender-s4",
            "longclaw-s4",
            "skye-s4"
          ]
        }
      },
      {
        "map": "Abyss",
        "a": 13,
        "b": 7,
        "k": {
          "stingray-s4": 25,
          "phuzzy-s4": 23,
          "asher-s4": 15,
          "amara-s4": 14,
          "caesparz-s4": 7,
          "night-s4": 17,
          "skye-s4": 14,
          "longclaw-s4": 10,
          "nova-s4": 10,
          "ender-s4": 6
        },
        "s": {
          "stingray-s4": [
            4,
            5
          ],
          "phuzzy-s4": [
            1,
            8
          ],
          "asher-s4": [
            7,
            1
          ],
          "amara-s4": [
            6,
            3
          ],
          "caesparz-s4": [
            6,
            1
          ],
          "night-s4": [
            7,
            1
          ],
          "skye-s4": [
            1,
            0
          ],
          "longclaw-s4": [
            7,
            0
          ],
          "nova-s4": [
            3,
            1
          ],
          "ender-s4": [
            4,
            0
          ]
        },
        "t": {
          "BLG": [
            "stingray-s4",
            "phuzzy-s4",
            "asher-s4",
            "amara-s4",
            "caesparz-s4"
          ],
          "XLG": [
            "night-s4",
            "skye-s4",
            "longclaw-s4",
            "nova-s4",
            "ender-s4"
          ]
        }
      },
      {
        "map": "Sunset",
        "a": 13,
        "b": 10,
        "k": {
          "stingray-s4": 28,
          "phuzzy-s4": 21,
          "caesparz-s4": 19,
          "amara-s4": 11,
          "asher-s4": 9,
          "skye-s4": 19,
          "night-s4": 20,
          "nova-s4": 18,
          "longclaw-s4": 17,
          "ender-s4": 8
        },
        "s": {
          "stingray-s4": [
            6,
            4
          ],
          "phuzzy-s4": [
            2,
            4
          ],
          "caesparz-s4": [
            7,
            2
          ],
          "amara-s4": [
            10,
            1
          ],
          "asher-s4": [
            5,
            1
          ],
          "skye-s4": [
            6,
            5
          ],
          "night-s4": [
            5,
            3
          ],
          "nova-s4": [
            9,
            2
          ],
          "longclaw-s4": [
            7,
            0
          ],
          "ender-s4": [
            9,
            1
          ]
        },
        "t": {
          "BLG": [
            "stingray-s4",
            "phuzzy-s4",
            "caesparz-s4",
            "amara-s4",
            "asher-s4"
          ],
          "XLG": [
            "skye-s4",
            "night-s4",
            "nova-s4",
            "longclaw-s4",
            "ender-s4"
          ]
        }
      }
    ]
  },
  {
    "region": "NA",
    "start": "2026-12-20T20:00:00Z",
    "a": "NBR",
    "b": "PRX",
    "winner": "PRX",
    "url": "https://pcmt.gg/events/s4-na/nbr-vs-prx-s4-group-c-2026-12-20",
    "stats": {
      "josh-s4": [
        44,
        26,
        11,
        3,
        257,
        74,
        170.9,
        1.287
      ],
      "platy-s4": [
        33,
        37,
        8,
        9,
        210,
        65,
        134.3,
        0.919
      ],
      "makya-s4": [
        29,
        38,
        15,
        4,
        171,
        63,
        104.3,
        0.814
      ],
      "art-s4": [
        26,
        33,
        6,
        9,
        174,
        63,
        114.1,
        0.806
      ],
      "lore-s4": [
        15,
        39,
        23,
        1,
        109,
        65,
        74.3,
        0.61
      ],
      "crocman-s4": [
        48,
        26,
        13,
        6,
        288,
        80,
        182.2,
        1.393
      ],
      "toastemup-s4": [
        41,
        29,
        26,
        2,
        274,
        80,
        188.7,
        1.362
      ],
      "jaden-s4": [
        44,
        28,
        4,
        8,
        256,
        70,
        159.6,
        1.191
      ],
      "tawn-s4": [
        25,
        32,
        12,
        2,
        163,
        70,
        111.4,
        0.847
      ],
      "hankyjanky-s4": [
        15,
        32,
        13,
        2,
        111,
        56,
        88.1,
        0.633
      ]
    },
    "maps": [
      {
        "map": "Bind",
        "a": 9,
        "b": 13,
        "k": {
          "josh-s4": 22,
          "platy-s4": 18,
          "makya-s4": 15,
          "art-s4": 10,
          "lore-s4": 10,
          "toastemup-s4": 17,
          "jaden-s4": 22,
          "crocman-s4": 17,
          "tawn-s4": 16,
          "hankyjanky-s4": 9
        },
        "s": {
          "josh-s4": [
            6,
            1
          ],
          "platy-s4": [
            2,
            6
          ],
          "makya-s4": [
            9,
            2
          ],
          "art-s4": [
            5,
            2
          ],
          "lore-s4": [
            9,
            1
          ],
          "toastemup-s4": [
            12,
            1
          ],
          "jaden-s4": [
            2,
            5
          ],
          "crocman-s4": [
            6,
            3
          ],
          "tawn-s4": [
            3,
            1
          ],
          "hankyjanky-s4": [
            7,
            0
          ]
        },
        "t": {
          "NBR": [
            "josh-s4",
            "platy-s4",
            "makya-s4",
            "art-s4",
            "lore-s4"
          ],
          "PRX": [
            "toastemup-s4",
            "jaden-s4",
            "crocman-s4",
            "tawn-s4",
            "hankyjanky-s4"
          ]
        }
      },
      {
        "map": "Haven",
        "a": 11,
        "b": 13,
        "k": {
          "josh-s4": 22,
          "platy-s4": 15,
          "art-s4": 16,
          "makya-s4": 14,
          "lore-s4": 5,
          "crocman-s4": 31,
          "toastemup-s4": 24,
          "jaden-s4": 22,
          "tawn-s4": 9,
          "hankyjanky-s4": 6
        },
        "s": {
          "josh-s4": [
            5,
            2
          ],
          "platy-s4": [
            6,
            3
          ],
          "art-s4": [
            1,
            7
          ],
          "makya-s4": [
            6,
            2
          ],
          "lore-s4": [
            14,
            0
          ],
          "crocman-s4": [
            7,
            3
          ],
          "toastemup-s4": [
            14,
            1
          ],
          "jaden-s4": [
            2,
            3
          ],
          "tawn-s4": [
            9,
            1
          ],
          "hankyjanky-s4": [
            6,
            2
          ]
        },
        "t": {
          "NBR": [
            "josh-s4",
            "platy-s4",
            "art-s4",
            "makya-s4",
            "lore-s4"
          ],
          "PRX": [
            "crocman-s4",
            "toastemup-s4",
            "jaden-s4",
            "tawn-s4",
            "hankyjanky-s4"
          ]
        }
      }
    ]
  },
  {
    "region": "NA",
    "start": "2026-12-23T02:00:00Z",
    "a": "BLG",
    "b": "GENG",
    "winner": "GENG",
    "url": "https://pcmt.gg/events/s4-na/geng-vs-blg-s4-group-d-2026-12-23",
    "stats": {
      "derpid-s4": [
        57,
        40,
        11,
        9,
        240,
        73,
        157.7,
        1.178
      ],
      "abstracq-s4": [
        50,
        46,
        25,
        4,
        230,
        76,
        151.1,
        1.12
      ],
      "masao-s4": [
        50,
        45,
        24,
        8,
        235,
        76,
        144.9,
        1.108
      ],
      "timothy-s4": [
        40,
        43,
        23,
        3,
        177,
        79,
        114.3,
        0.964
      ],
      "krspy-s4": [
        35,
        48,
        14,
        4,
        155,
        62,
        100.6,
        0.765
      ],
      "stingray-s4": [
        54,
        48,
        18,
        8,
        246,
        68,
        167.7,
        1.132
      ],
      "phuzzy-s4": [
        51,
        43,
        5,
        19,
        225,
        78,
        142.7,
        1.061
      ],
      "~jooah": [
        46,
        45,
        10,
        3,
        196,
        65,
        129.8,
        0.95
      ],
      "asher-s4": [
        41,
        44,
        12,
        4,
        176,
        70,
        121.3,
        0.914
      ],
      "caesparz-s4": [
        30,
        52,
        38,
        1,
        187,
        70,
        141.6,
        0.908
      ]
    },
    "maps": [
      {
        "map": "Sunset",
        "a": 13,
        "b": 8,
        "k": {
          "abstracq-s4": 19,
          "derpid-s4": 17,
          "timothy-s4": 11,
          "masao-s4": 13,
          "krspy-s4": 10,
          "stingray-s4": 23,
          "~jooah": 19,
          "asher-s4": 15,
          "phuzzy-s4": 16,
          "caesparz-s4": 10
        },
        "s": {
          "abstracq-s4": [
            8,
            2
          ],
          "derpid-s4": [
            2,
            3
          ],
          "timothy-s4": [
            8,
            1
          ],
          "masao-s4": [
            4,
            2
          ],
          "krspy-s4": [
            3,
            1
          ],
          "stingray-s4": [
            6,
            3
          ],
          "~jooah": [
            3,
            2
          ],
          "asher-s4": [
            3,
            2
          ],
          "phuzzy-s4": [
            0,
            5
          ],
          "caesparz-s4": [
            12,
            0
          ]
        },
        "t": {
          "GENG": [
            "abstracq-s4",
            "derpid-s4",
            "timothy-s4",
            "masao-s4",
            "krspy-s4"
          ],
          "BLG": [
            "stingray-s4",
            "~jooah",
            "asher-s4",
            "phuzzy-s4",
            "caesparz-s4"
          ]
        }
      },
      {
        "map": "Abyss",
        "a": 8,
        "b": 13,
        "k": {
          "derpid-s4": 23,
          "timothy-s4": 18,
          "masao-s4": 18,
          "krspy-s4": 17,
          "abstracq-s4": 11,
          "phuzzy-s4": 20,
          "caesparz-s4": 12,
          "stingray-s4": 12,
          "asher-s4": 12,
          "~jooah": 13
        },
        "s": {
          "derpid-s4": [
            6,
            4
          ],
          "timothy-s4": [
            8,
            0
          ],
          "masao-s4": [
            9,
            2
          ],
          "krspy-s4": [
            5,
            3
          ],
          "abstracq-s4": [
            10,
            1
          ],
          "phuzzy-s4": [
            4,
            7
          ],
          "caesparz-s4": [
            11,
            0
          ],
          "stingray-s4": [
            5,
            2
          ],
          "asher-s4": [
            7,
            1
          ],
          "~jooah": [
            3,
            1
          ]
        },
        "t": {
          "GENG": [
            "derpid-s4",
            "timothy-s4",
            "masao-s4",
            "krspy-s4",
            "abstracq-s4"
          ],
          "BLG": [
            "phuzzy-s4",
            "caesparz-s4",
            "stingray-s4",
            "asher-s4",
            "~jooah"
          ]
        }
      },
      {
        "map": "Summit",
        "a": 8,
        "b": 13,
        "k": {
          "masao-s4": 19,
          "abstracq-s4": 20,
          "derpid-s4": 17,
          "timothy-s4": 11,
          "krspy-s4": 8,
          "stingray-s4": 19,
          "phuzzy-s4": 15,
          "asher-s4": 14,
          "~jooah": 14,
          "caesparz-s4": 8
        },
        "s": {
          "masao-s4": [
            11,
            4
          ],
          "abstracq-s4": [
            7,
            1
          ],
          "derpid-s4": [
            3,
            2
          ],
          "timothy-s4": [
            7,
            2
          ],
          "krspy-s4": [
            6,
            0
          ],
          "stingray-s4": [
            7,
            3
          ],
          "phuzzy-s4": [
            1,
            7
          ],
          "asher-s4": [
            2,
            1
          ],
          "~jooah": [
            4,
            0
          ],
          "caesparz-s4": [
            15,
            1
          ]
        },
        "t": {
          "GENG": [
            "masao-s4",
            "abstracq-s4",
            "derpid-s4",
            "timothy-s4",
            "krspy-s4"
          ],
          "BLG": [
            "stingray-s4",
            "phuzzy-s4",
            "asher-s4",
            "~jooah",
            "caesparz-s4"
          ]
        }
      }
    ]
  },
  {
    "region": "NA",
    "start": "2026-12-31T03:00:00Z",
    "a": "BLG",
    "b": "CR",
    "winner": "CR",
    "url": "https://pcmt.gg/events/s4-na/blg-vs-cr-s4-swiss-stage-2026-12-31",
    "stats": {
      "stingray-s4": [
        33,
        37,
        9,
        5,
        231,
        76,
        162.1,
        1.036
      ],
      "phuzzy-s4": [
        24,
        31,
        10,
        8,
        185,
        56,
        117.6,
        0.813
      ],
      "asher-s4": [
        24,
        33,
        13,
        2,
        167,
        56,
        119,
        0.812
      ],
      "caesparz-s4": [
        19,
        33,
        10,
        2,
        148,
        61,
        98.2,
        0.692
      ],
      "amara-s4": [
        21,
        33,
        9,
        2,
        146,
        61,
        87.8,
        0.687
      ],
      "jooah-s4": [
        39,
        23,
        25,
        3,
        271,
        85,
        182.2,
        1.434
      ],
      "apple-s4": [
        40,
        22,
        14,
        5,
        261,
        83,
        171.2,
        1.362
      ],
      "~linus": [
        28,
        21,
        23,
        2,
        187,
        85,
        118.9,
        1.139
      ],
      "nolan-s4": [
        31,
        28,
        16,
        6,
        229,
        76,
        153.3,
        1.122
      ],
      "nut-s4": [
        29,
        27,
        10,
        6,
        192,
        83,
        142.1,
        1.067
      ]
    },
    "maps": [
      {
        "map": "Haven",
        "a": 4,
        "b": 13,
        "k": {
          "stingray-s4": 14,
          "phuzzy-s4": 10,
          "asher-s4": 9,
          "amara-s4": 8,
          "caesparz-s4": 4,
          "jooah-s4": 20,
          "apple-s4": 18,
          "nut-s4": 16,
          "~linus": 11,
          "nolan-s4": 10
        },
        "s": {
          "stingray-s4": [
            1,
            1
          ],
          "phuzzy-s4": [
            5,
            5
          ],
          "asher-s4": [
            5,
            0
          ],
          "amara-s4": [
            9,
            1
          ],
          "caesparz-s4": [
            7,
            0
          ],
          "jooah-s4": [
            11,
            1
          ],
          "apple-s4": [
            3,
            1
          ],
          "nut-s4": [
            4,
            4
          ],
          "~linus": [
            12,
            1
          ],
          "nolan-s4": [
            13,
            3
          ]
        },
        "t": {
          "BLG": [
            "stingray-s4",
            "phuzzy-s4",
            "asher-s4",
            "amara-s4",
            "caesparz-s4"
          ],
          "CR": [
            "jooah-s4",
            "apple-s4",
            "nut-s4",
            "~linus",
            "nolan-s4"
          ]
        }
      },
      {
        "map": "Lotus",
        "a": 11,
        "b": 13,
        "k": {
          "stingray-s4": 19,
          "asher-s4": 15,
          "caesparz-s4": 15,
          "phuzzy-s4": 14,
          "amara-s4": 13,
          "apple-s4": 22,
          "jooah-s4": 19,
          "nolan-s4": 21,
          "~linus": 17,
          "nut-s4": 13
        },
        "s": {
          "stingray-s4": [
            8,
            4
          ],
          "asher-s4": [
            8,
            2
          ],
          "caesparz-s4": [
            3,
            2
          ],
          "phuzzy-s4": [
            5,
            3
          ],
          "amara-s4": [
            0,
            1
          ],
          "apple-s4": [
            11,
            4
          ],
          "jooah-s4": [
            14,
            2
          ],
          "nolan-s4": [
            3,
            3
          ],
          "~linus": [
            11,
            1
          ],
          "nut-s4": [
            6,
            2
          ]
        },
        "t": {
          "BLG": [
            "stingray-s4",
            "asher-s4",
            "caesparz-s4",
            "phuzzy-s4",
            "amara-s4"
          ],
          "CR": [
            "apple-s4",
            "jooah-s4",
            "nolan-s4",
            "~linus",
            "nut-s4"
          ]
        }
      }
    ]
  }
];
