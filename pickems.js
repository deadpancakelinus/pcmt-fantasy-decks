// Pick'ems brackets. Strict JSON inside the array (double quotes, no trailing commas, no comments) because the server reads it too.
// seeds: group placings (A1 = 1st in Group A) -> team code.
// series n: a and b are a seed ("A2"), the winner of series n ("W1") or the loser of series n ("L1").
// start: when picks for that series lock (null = time not known yet). score: [a maps, b maps] once finished, else null.
// url: the series page on PCMT.gg once it is listed.
// mode "games" (NA Season 4): no bracket. The sync adds every game PCMT.gg schedules for the event as its own series
// (a and b are team codes, seeds maps each code to itself, teams has the full names, round is PCMT.gg's stage).

var PCMT_PICKEMS = [
  {
    "id": "emea-s2",
    "name": "EMEA S2 Playoffs",
    "region": "EMEA",
    "event": "s2-emea",
    "seeds": {
      "A1": "NIP",
      "A2": "XTC",
      "A3": "ATLC",
      "A4": "FaZe",
      "A5": "HOT",
      "B1": "SOG",
      "B2": "NATS",
      "B3": "NOOT",
      "B4": "LARP",
      "B5": "SEAL"
    },
    "series": [
      {
        "n": 1,
        "round": "Upper round 1",
        "a": "A2",
        "b": "B3",
        "bo": 3,
        "start": "2026-10-17T18:00:00Z",
        "score": [
          2,
          0
        ],
        "url": "https://pcmt.gg/events/s2-emea/noot-vs-xtc-s2-playoffs-2026-10-17"
      },
      {
        "n": 2,
        "round": "Upper round 1",
        "a": "B2",
        "b": "A3",
        "bo": 3,
        "start": "2026-10-24T17:00:00Z",
        "score": [
          2,
          0
        ],
        "url": "https://pcmt.gg/events/s2-emea/nats-vs-atlc-s2-playoffs-2026-10-24"
      },
      {
        "n": 3,
        "round": "Upper semifinal",
        "a": "B1",
        "b": "W1",
        "bo": 3,
        "start": "2026-11-15T15:00:00Z",
        "score": [
          0,
          2
        ],
        "url": "https://pcmt.gg/events/s2-emea/sog-vs-xtc-s2-playoffs-2026-11-15"
      },
      {
        "n": 4,
        "round": "Upper semifinal",
        "a": "A1",
        "b": "W2",
        "bo": 3,
        "start": "2026-11-05T21:30:00Z",
        "score": [
          1,
          0
        ],
        "url": "https://pcmt.gg/events/s2-emea/nats-vs-nip-s2-playoffs-2026-11-05"
      },
      {
        "n": 5,
        "round": "Upper final",
        "a": "W3",
        "b": "W4",
        "bo": 3,
        "start": "2026-11-29T14:00:00Z",
        "score": [
          2,
          0
        ],
        "url": "https://pcmt.gg/events/s2-emea/xtc-vs-nip-s2-playoffs-2026-11-29"
      },
      {
        "n": 6,
        "round": "Lower round 1",
        "a": "A4",
        "b": "B5",
        "bo": 3,
        "start": "2026-10-11T18:00:00Z",
        "score": [
          1,
          2
        ],
        "url": "https://pcmt.gg/events/s2-emea/faze-vs-seal-s2-playoffs-2026-10-11"
      },
      {
        "n": 7,
        "round": "Lower round 1",
        "a": "B4",
        "b": "A5",
        "bo": 3,
        "start": "2026-10-18T18:00:00Z",
        "score": [
          0,
          2
        ],
        "url": "https://pcmt.gg/events/s2-emea/larp-vs-hot-s2-playoffs-2026-10-18"
      },
      {
        "n": 8,
        "round": "Lower round 2",
        "a": "L1",
        "b": "W6",
        "bo": 3,
        "start": "2026-11-01T19:00:00Z",
        "score": [
          1,
          2
        ],
        "url": "https://pcmt.gg/events/s2-emea/noot-vs-seal-s2-playoffs-2026-11-01"
      },
      {
        "n": 9,
        "round": "Lower round 2",
        "a": "L2",
        "b": "W7",
        "bo": 3,
        "start": "2026-11-29T16:00:00Z",
        "score": [
          0,
          2
        ],
        "url": "https://pcmt.gg/events/s2-emea/hot-vs-atlc-s2-playoffs-2026-11-29"
      },
      {
        "n": 10,
        "round": "Lower round 3",
        "a": "L4",
        "b": "W8",
        "bo": 3,
        "start": "2026-11-29T20:00:00Z",
        "score": [
          1,
          2
        ],
        "url": "https://pcmt.gg/events/s2-emea/nats-vs-seal-s2-playoffs-2026-11-29"
      },
      {
        "n": 11,
        "round": "Lower round 3",
        "a": "L3",
        "b": "W9",
        "bo": 3,
        "start": "2026-12-02T20:00:00Z",
        "score": [
          1,
          2
        ],
        "url": "https://pcmt.gg/events/s2-emea/hot-vs-sog-s2-playoffs-2026-12-02"
      },
      {
        "n": 12,
        "round": "Lower semifinal",
        "a": "W10",
        "b": "W11",
        "bo": 3,
        "start": "2026-12-09T19:30:00Z",
        "score": [
          0,
          2
        ],
        "url": "https://pcmt.gg/events/s2-emea/hot-vs-seal-s2-playoffs-2026-12-09"
      },
      {
        "n": 13,
        "round": "Lower final",
        "a": "L5",
        "b": "W12",
        "bo": 5,
        "start": "2026-12-16T19:00:00Z",
        "score": [
          2,
          3
        ],
        "url": "https://pcmt.gg/events/s2-emea/nip-vs-hot-s2-playoffs-2026-12-16"
      },
      {
        "n": 14,
        "round": "Grand final",
        "a": "W5",
        "b": "W13",
        "bo": 5,
        "start": null,
        "score": null,
        "url": null
      }
    ]
  },
  {
    "id": "na-s3",
    "name": "NA S3 Playoffs",
    "region": "NA",
    "event": "s3-na",
    "seeds": {
      "A1": "C9",
      "A2": "T1",
      "A3": "FSG",
      "A4": "TL",
      "B1": "SRB",
      "B2": "SPG",
      "B3": "TS",
      "B4": "NAVI"
    },
    "series": [
      {
        "n": 1,
        "round": "Upper round 1",
        "a": "A2",
        "b": "B3",
        "bo": 3,
        "start": "2026-08-26T00:00:00Z",
        "score": [
          2,
          0
        ],
        "url": "https://pcmt.gg/events/s3-na/t1-vs-ts-s3-playoffs-2026-08-26"
      },
      {
        "n": 2,
        "round": "Upper round 1",
        "a": "B2",
        "b": "A3",
        "bo": 3,
        "start": "2026-09-12T00:00:00Z",
        "score": [
          2,
          0
        ],
        "url": "https://pcmt.gg/events/s3-na/spg-vs-fsg-s3-playoffs-2026-09-12"
      },
      {
        "n": 3,
        "round": "Upper semifinal",
        "a": "B1",
        "b": "W1",
        "bo": 3,
        "start": "2026-09-10T01:00:00Z",
        "score": [
          0,
          2
        ],
        "url": "https://pcmt.gg/events/s3-na/t1-vs-srb-s3-playoffs-2026-09-09"
      },
      {
        "n": 4,
        "round": "Upper semifinal",
        "a": "A1",
        "b": "W2",
        "bo": 3,
        "start": "2026-09-19T00:30:00Z",
        "score": [
          0,
          2
        ],
        "url": "https://pcmt.gg/events/s3-na/c9-vs-spg-s3-playoffs-2026-09-19"
      },
      {
        "n": 5,
        "round": "Lower round 1",
        "a": "A4",
        "b": "L1",
        "bo": 3,
        "start": "2026-09-20T00:00:00Z",
        "score": [
          2,
          0
        ],
        "url": "https://pcmt.gg/events/s3-na/tl-vs-ts-s3-playoffs-2026-09-20"
      },
      {
        "n": 6,
        "round": "Lower round 1",
        "a": "B4",
        "b": "L2",
        "bo": 3,
        "start": "2026-09-19T01:00:00Z",
        "score": [
          2,
          0
        ],
        "url": "https://pcmt.gg/events/s3-na/fsg-vs-navi-s3-playoffs-2026-09-19"
      },
      {
        "n": 7,
        "round": "Lower round 2",
        "a": "L3",
        "b": "W6",
        "bo": 3,
        "start": "2026-09-27T00:00:00Z",
        "score": [
          0,
          2
        ],
        "url": "https://pcmt.gg/events/s3-na/srb-vs-navi-s3-playoffs-2026-09-27-2"
      },
      {
        "n": 8,
        "round": "Lower round 2",
        "a": "L4",
        "b": "W5",
        "bo": 3,
        "start": "2026-09-28T01:00:00Z",
        "score": [
          2,
          1
        ],
        "url": "https://pcmt.gg/events/s3-na/c9-vs-tl-s3-playoffs-2026-09-28"
      },
      {
        "n": 9,
        "round": "Upper final",
        "a": "W3",
        "b": "W4",
        "bo": 3,
        "start": "2026-10-03T00:00:00Z",
        "score": [
          1,
          2
        ],
        "url": "https://pcmt.gg/events/s3-na/t1-vs-spg-s3-playoffs-2026-10-03"
      },
      {
        "n": 10,
        "round": "Lower semifinal",
        "a": "W7",
        "b": "W8",
        "bo": 3,
        "start": "2026-10-10T01:00:00Z",
        "score": [
          2,
          1
        ],
        "url": "https://pcmt.gg/events/s3-na/navi-vs-c9-s3-playoffs-2026-10-10"
      },
      {
        "n": 11,
        "round": "Lower final",
        "a": "L9",
        "b": "W10",
        "bo": 5,
        "start": "2026-10-24T00:00:00Z",
        "score": [
          3,
          0
        ],
        "url": "https://pcmt.gg/events/s3-na/t1-vs-navi-s3-playoffs-2026-10-24-2"
      },
      {
        "n": 12,
        "round": "Grand final",
        "a": "W9",
        "b": "W11",
        "bo": 5,
        "start": "2026-10-28T23:30:00Z",
        "score": [
          3,
          0
        ],
        "url": "https://pcmt.gg/events/s3-na/t1-vs-spg-s3-playoffs-2026-10-28-2"
      }
    ]
  },
  {
    "id": "na-s4",
    "name": "NA Season 4",
    "region": "NA",
    "mode": "games",
    "swiss": true,
    "event": "s4-na",
    "season": 4,
    "seeds": {
      "FNC": "FNC",
      "WBG": "WBG",
      "EDM": "EDM",
      "CR": "CR",
      "NBR": "NBR",
      "PRX": "PRX",
      "BLG": "BLG",
      "TANK": "TANK",
      "LOUD": "LOUD",
      "SRG": "SRG",
      "DEI": "DEI",
      "EDG": "EDG",
      "DRX": "DRX",
      "NRG": "NRG",
      "GENG": "GENG",
      "XLG": "XLG"
    },
    "teams": {
      "FNC": "Freaks Need Caesparz",
      "WBG": "We Been Gaming",
      "EDM": "Everybody Dance Meow",
      "CR": "CRazy Zigzagoon",
      "NBR": "Namebrand Ramyeon",
      "PRX": "Perfect RetaXe",
      "BLG": "Bartho Lomew Gaming",
      "TANK": "TANKERS",
      "LOUD": "Leading Ourselves Under Delusion",
      "SRG": "Shaymins Really Good",
      "DEI": "Doofenshmirtz Evil Inc.",
      "EDG": "EggheaD Gaming",
      "DRX": "Doing Rails of X",
      "NRG": "Not Really Good",
      "GENG": "Generally Goofy",
      "XLG": "Xtremely Lacking Gamesense"
    },
    "series": [
      {
        "n": 1,
        "round": "Group A",
        "a": "FNC",
        "b": "WBG",
        "bo": 3,
        "start": "2026-11-18T03:00:00Z",
        "score": [
          2,
          0
        ],
        "url": "https://pcmt.gg/events/s4-na/fnc-vs-wbg-s4-group-a-2026-11-18"
      },
      {
        "n": 2,
        "round": "Group B",
        "a": "EDM",
        "b": "CR",
        "bo": 3,
        "start": "2026-11-20T01:00:00Z",
        "score": [
          2,
          0
        ],
        "url": "https://pcmt.gg/events/s4-na/edm-vs-cr-s4-group-b-2026-11-20"
      },
      {
        "n": 3,
        "round": "Group C",
        "a": "NBR",
        "b": "PRX",
        "bo": 3,
        "start": "2026-11-22T02:00:00Z",
        "score": [
          2,
          1
        ],
        "url": "https://pcmt.gg/events/s4-na/nbr-vs-prx-s4-group-c-2026-11-22"
      },
      {
        "n": 4,
        "round": "Group D",
        "a": "BLG",
        "b": "TANK",
        "bo": 3,
        "start": "2026-11-23T02:00:00Z",
        "score": [
          0,
          2
        ],
        "url": "https://pcmt.gg/events/s4-na/blg-vs-tank-s4-group-d-2026-11-23"
      },
      {
        "n": 5,
        "round": "Group A",
        "a": "LOUD",
        "b": "SRG",
        "bo": 3,
        "start": "2026-11-26T03:00:00Z",
        "score": [
          0,
          2
        ],
        "url": "https://pcmt.gg/events/s4-na/loud-vs-srg-s4-group-a-2026-11-26"
      },
      {
        "n": 6,
        "round": "Group B",
        "a": "DEI",
        "b": "EDG",
        "bo": 3,
        "start": "2026-11-28T00:00:00Z",
        "score": [
          2,
          0
        ],
        "url": "https://pcmt.gg/events/s4-na/dei-vs-edg-s4-group-b-2026-11-28"
      },
      {
        "n": 7,
        "round": "Group C",
        "a": "DRX",
        "b": "NRG",
        "bo": 3,
        "start": "2026-11-29T22:00:00Z",
        "score": [
          1,
          2
        ],
        "url": "https://pcmt.gg/events/s4-na/drx-vs-nrg-s4-group-c-2026-11-29"
      },
      {
        "n": 8,
        "round": "Group C",
        "a": "PRX",
        "b": "DRX",
        "bo": 3,
        "start": "2026-12-02T23:30:00Z",
        "score": [
          2,
          1
        ],
        "url": "https://pcmt.gg/events/s4-na/prx-vs-drx-s4-group-c-2026-12-02"
      },
      {
        "n": 9,
        "round": "Group A",
        "a": "WBG",
        "b": "LOUD",
        "bo": 3,
        "start": "2026-12-03T02:00:00Z",
        "score": [
          2,
          0
        ],
        "url": "https://pcmt.gg/events/s4-na/wbg-vs-loud-s4-group-a-2026-12-03"
      },
      {
        "n": 10,
        "round": "Group D",
        "a": "GENG",
        "b": "XLG",
        "bo": 3,
        "start": "2026-12-03T21:00:00Z",
        "score": [
          2,
          1
        ],
        "url": "https://pcmt.gg/events/s4-na/geng-vs-xlg-s4-group-d-2026-12-03"
      },
      {
        "n": 11,
        "round": "Group D",
        "a": "TANK",
        "b": "GENG",
        "bo": 3,
        "start": "2026-12-11T02:00:00Z",
        "score": [
          2,
          0
        ],
        "url": "https://pcmt.gg/events/s4-na/tank-vs-geng-s4-group-d-2026-12-11"
      },
      {
        "n": 12,
        "round": "Group A",
        "a": "FNC",
        "b": "SRG",
        "bo": 3,
        "start": "2026-12-11T03:00:00Z",
        "score": [
          1,
          2
        ],
        "url": "https://pcmt.gg/events/s4-na/fnc-vs-srg-s4-group-a-2026-12-11"
      },
      {
        "n": 13,
        "round": "Group C",
        "a": "NBR",
        "b": "NRG",
        "bo": 3,
        "start": "2026-12-12T01:00:00Z",
        "score": [
          0,
          2
        ],
        "url": "https://pcmt.gg/events/s4-na/nbr-vs-nrg-s4-group-c-2026-12-12"
      },
      {
        "n": 15,
        "round": "Group B",
        "a": "DEI",
        "b": "EDM",
        "bo": 3,
        "start": "2026-12-14T00:30:00Z",
        "score": [
          1,
          2
        ],
        "url": "https://pcmt.gg/events/s4-na/dei-vs-edm-s4-group-b-2026-12-14"
      },
      {
        "n": 16,
        "round": "Group B",
        "a": "EDG",
        "b": "CR",
        "bo": 3,
        "start": "2026-12-14T01:00:00Z",
        "score": [
          2,
          0
        ],
        "url": "https://pcmt.gg/events/s4-na/edg-vs-cr-s4-group-b-2026-12-14"
      },
      {
        "n": 17,
        "round": "Group B",
        "a": "DEI",
        "b": "EDG",
        "bo": 3,
        "start": "2026-12-20T02:30:00Z",
        "score": [
          1,
          2
        ],
        "url": "https://pcmt.gg/events/s4-na/dei-vs-edg-s4-group-b-2026-12-20"
      },
      {
        "n": 18,
        "round": "Group D",
        "a": "BLG",
        "b": "XLG",
        "bo": 3,
        "start": "2026-12-20T03:00:00Z",
        "score": [
          2,
          1
        ],
        "url": "https://pcmt.gg/events/s4-na/blg-vs-xlg-s4-group-d-2026-12-20"
      },
      {
        "n": 19,
        "round": "Group C",
        "a": "NBR",
        "b": "PRX",
        "bo": 3,
        "start": "2026-12-20T20:00:00Z",
        "score": [
          0,
          2
        ],
        "url": "https://pcmt.gg/events/s4-na/nbr-vs-prx-s4-group-c-2026-12-20"
      },
      {
        "n": 20,
        "round": "Group D",
        "a": "BLG",
        "b": "GENG",
        "bo": 3,
        "start": "2026-12-23T02:00:00Z",
        "score": [
          1,
          2
        ],
        "extra": 1,
        "url": "https://pcmt.gg/events/s4-na/geng-vs-blg-s4-group-d-2026-12-23"
      },
      {
        "n": 21,
        "round": "Swiss Stage",
        "a": "BLG",
        "b": "CR",
        "bo": 3,
        "start": "2026-12-31T03:00:00Z",
        "score": [
          0,
          2
        ],
        "url": "https://pcmt.gg/events/s4-na/blg-vs-cr-s4-swiss-stage-2026-12-31"
      },
      {
        "n": 22,
        "round": "Swiss Stage",
        "a": "EDM",
        "b": "GENG",
        "bo": 3,
        "start": "2027-01-03T00:00:00Z",
        "score": null,
        "url": "https://pcmt.gg/events/s4-na/edm-vs-geng-s4-swiss-stage-2027-01-03"
      },
      {
        "n": 23,
        "round": "Swiss Stage",
        "a": "DEI",
        "b": "LOUD",
        "bo": 3,
        "start": "2027-01-03T02:00:00Z",
        "score": null,
        "url": "https://pcmt.gg/events/s4-na/dei-vs-loud-s4-swiss-stage-2027-01-03"
      },
      {
        "n": 24,
        "round": "Group A",
        "a": "FNC",
        "b": "WBG",
        "bo": 3,
        "start": "2027-01-03T03:00:00Z",
        "score": null,
        "url": "https://pcmt.gg/events/s4-na/fnc-vs-wbg-s4-group-a-2027-01-03"
      },
      {
        "n": 25,
        "round": "Swiss Stage",
        "a": "TANK",
        "b": "EDG",
        "bo": 3,
        "start": "2027-01-04T01:00:00Z",
        "score": null,
        "url": "https://pcmt.gg/events/s4-na/tank-vs-edg-s4-swiss-stage-2027-01-04"
      }
    ],
    "last": 25
  }
];
