---
title: "TRPL19章 高度なトレイトについて"
description: "第二回TRPL勉強会参加記を兼ねて"
publishedAt: "2026-12-30"
---

この記事は[Aizu Advent Calendar 2026](https://adventar.org/calendars/13361)の23日目の記事です。公開したのは12/30。例のごとく遅れました、申し訳ない...。
先日の[第二回TRPL勉強会](https://zli.connpass.com/event/415983/)の体験記の一環としてTRPLのやりきれなかった章についての記事を書いています。今回は19章全体[^chapter]について書かせて頂く予定だったのですが、わたしの知識不足により、納得のいく完成度だったのが19.2 高度なトレイトのみであったため、こちらを投稿させていただきます (Rust難しい...)。

## 自己紹介

Tenplantです。学部4年生です。
普段はフロントエンドに携わらせていただくことが多いです。時々で面白いなと思った技術(最近は Rust )を触っているので特にこれをやっているみたいなことはないです。最近やったことといえば、brew のパッと移行できそうなものをすべて nix に移したりでしょうか。これAIにやらせた方が良さそうだなーとか思いながら、ターミナルを叩いていました。そもそもこんなの入れてたか？みたいなものも入っていたため、これからも使うかどうかの判断も結局するので大して労力が変わらない気もしますが。いや変わるか。これからcaskはちょっと色々考えないとなのでしばらく放置するかもしれません。
ブログを書くのをめんどくさがっていたため、個人としては初めてのブログになります。また別な記事を書けたらと思います。私的な文章を書くのも久しぶりなので好きに書けて結構楽しいです。
また技術的に誤っている箇所がありましたら、連絡を下さると助かります。

## 勉強会の感想

今回二回目の参加でした。個人的には今回の方が楽しかったです。(前回もすごく楽しかったです) 自分一人で読んでいるだけでは得られない疑問点が明らかになり, 前回できなかったreferenceやソースを覗きに行ったりと普段より深い学習ができました。勉強会の所感としてはこのような形です。
さすがに二回目の感想でブログを書くのはできなくはないのですが、前回の内容と重複する部分が増えてしまいますので今回は書かないと思います。感想以外も含めれば、 むしろ疑問点や論点のリサーチをしっかり書いているので前回よりは書けると思いますが、 少々手間なのとわざわざ記事にする内容かと言われると微妙なラインなため、暫くは個人のメモのまま置いておくと思います。
もし、次また参加するとしたら、さすがに最低限は教えられるようにならないとなとは思っています。

## 高度なトレイト

### 関連型

以下が関連型の例です。

```rust
struct Counter;
impl Iterator for Counter {
    type Item = u32; // ← これ
    fn next(&mut self) -> Option<Self::Item> {
        Some(1)
    }
}
```

ジェネリクスでも良いのではないでしょうか？ですが、ジェネリクスでは一点懸念があります。
トレイトがジェネリック型引数を持つ場合、型引数が違う複数のトレイト実装を単一の実装先の型に対して定義することができるという点です。
ジェネリック型引数の異なる複数のトレイトを単一の型に対して実装した場合、コンパイラ側でどちらの実装を使えばいいかが分からないので明確にするために型注釈を求められたり, フルパス記法(後述)で記述することを求められるかもしれません。それらをいちいち書くのは冗長である場合があります。それを解消できるのが関連型です。ここまでがTRPLの要約です。

ではジェネリクスと関連型をどのように利用するべきでしょう？煩雑、冗長になる場合に、単に関連型を使えばいいというものなのでしょうか？

例を挙げましょう。

```rust
struct Number(i32);
trait Convert<T> {
    fn convert(&self) -> T;
}

impl Convert<String> for Number {
    fn convert(&self) -> String {
        self.0.to_string()
    }
}
impl Convert<f64> for Number {
    fn convert(&self) -> f64 {
        self.0 as f64
    }
}

fn main() {
    let num = Number(2);
    let text: String = num.convert();
    let float: f64 = num.convert();
}
```

`Convert`トレイトのように複数の実装を必要とすることもあります。
関連型を利用するかジェネリクスを利用するかの判断は以下のようにできるかもしれません。

- 実装先の型やトレイトの型引数から一意に定まる型であれば、関連型を利用する。
- 利用者の目的によって実装を選択する必要があるのであれば、ジェネリクスを利用する。

複数の実装を許すことで利用者が実装を選択できるという利便性が得られますが、実装の責務を考えるコストや型注釈が必要になることによる煩雑さなどの複雑性が生じる可能性もあるため、これらのトレードオフについて私たちは適切に考えて選択する必要があります。

次にこれらを併用することも考えられます。

```rust
pub trait TryFrom<T>: Sized {
    type Error;

    fn try_from(value: T) -> Result<Self, Self::Error>;
}
```

```rust
impl TryFrom<String> for UserId {
    type Error = ParseError;
    // ...
}

impl TryFrom<i64> for UserId {
    type Error = RangeError;
    // ...
}
```

変換元の型によって変換処理が異なるため、ジェネリック型引数を利用することにある程度の合理性があります。
一方、変換元と変換先の型が分かれば、変換の処理で発生しうるエラー型は利用者が選択する必要なく決まるので`Error`は関連型として定義されています。
また、実装先の型と引数の型からトレイト実装を特定できるため、型注釈やフルパス記法による記述を必要としていません。

この例からジェネリクスと関連型の役割をより明確化できるかもしれません。

- ジェネリクスはトレイト実装を選択するための型情報を提供する。
- 関連型は選択されたトレイト実装に付随する型情報を提供する。

まとめると、実装の選択に必要な型はジェネリック型引数として定義し、実装が決まると一意に定まることを保証したい型は関連型として定義する。両者を適切に使い分けることによって必要な柔軟性を保ちながら、不要な実装の選択肢を省くことができます。

### フルパス記法

```rust
struct S;
impl S {
    fn f() { println!("S"); }
}
trait T1 {
    fn f() { println!("T1 f"); }
}
impl T1 for S {}
trait T2 {
    fn f() { println!("T2 f"); }
}
impl T2 for S {}
S::f();          // Calls the inherent impl.
<S as T1>::f();  // Calls the T1 trait function.
<S as T2>::f();  // Calls the T2 trait function.
```

> _[Qualified paths - The Rust Reference](https://doc.rust-lang.org/reference/paths.html#qualified-paths)の例_

フルパス記法は固有実装やトレイト実装、複数のトレイト実装が同名であった場合、どの実装を利用するかをコンパイラが判断できるようにするために実装先のトレイトや型を明示的に記述することです。

### コヒーレンスと孤児規則

ニュータイプパターンに付随してまずは10章で触れたコヒーレンスと孤児規則、重複規則についてもせっかくなので触れましょう。

#### コヒーレンス

コヒーレンスとは任意のトレイトと型の組み合わせに対して、適用される実装が高々一つに定まる状態のことを指します。

#### 重複規則とは

これについては[Trait implementation coherence](https://doc.rust-lang.org/reference/items/implementations.html#trait-implementation-coherence)に定義が書いています。
実装対象のトレイトの積集合が空ではない かつ トレイト実装は同じ型によってインスタンス化(具体化)され得る時に二つのトレイト実装が重複します。これを防ぐために設けられたのが重複規則です。

具体的に例を挙げると、

```rust
trait Trait {}
struct A;

impl Trait for A {}
impl Trait for A {}
```

このような実装を防ぎます。

検証の細かい仕様については[Overlap checks - rustc-dev-guide](https://rustc-dev-guide.rust-lang.org/coherence.html#overlap-checks)が細かく書かれています。
また重複しているかの検証には暗黙的な否定実装チェックが行われます。

##### 暗黙的否定実装チェック

暗黙的否定実装チェックは`impl_intersection_has_impossible_obligation`(stable) によって行われます。

_stdクレート_

```rust
impl<E> From<E> for Box<dyn Error> where E: Error {}
```

_自クレート_

```rust
struct MyLocalType; // std::error::Errorを実装していない
impl From<MyLocalType> for Box<dyn Error> {}
```

`MyLocalType`は自クレートの型であり、自クレートで`std::error::Error`を実装していない場合、他クレートからも実装され得ない (上流は`MyLocalType`を知らず、下流は孤児規則 (後述) により実装できない)。 よって、コンパイラは暗黙的に`!Error`とみなすことができるため、重複規則に違反しません[^blanket]。

##### 明示的否定実装チェック

unstableなので少々蛇足ですが、せっかくなので明示的否定実装チェックについても触れておきましょう。
明示的否定実装チェックは`impl_intersection_has_negative_obligation`(unstable) によって行われています。

_自クレート_

```rust
struct MyCustomErrorType;
// stdでは&str: !Error
impl From<&str> for MyCustomErrorType {}
impl<E> From<E> for MyCustomErrorType where E: Error {}
```

例えば、このようなコードの場合、`std`が`&str: !Error`(negative impl)を提供しているため、重複は発生しません。
名前の通り明示的に否定の記述がされている必要があります[^intercrate]。

#### 孤児規則とは

孤児規則の基本についてはTRPLで押さえていると思います。

> 外部のトレイトを外部の型に対して実装することはできません。
> この制限は、コヒーレンス(coherence)、特に孤児のルール(orphan rule)と呼ばれる特性の一部で、親の型が存在しないためにそう命名されました。
> [トレイトを型に実装する - TRPL 10.2](https://doc.rust-jp.rs/book-ja/ch10-02-traits.html#%E3%83%88%E3%83%AC%E3%82%A4%E3%83%88%E3%82%92%E5%9E%8B%E3%81%AB%E5%AE%9F%E8%A3%85%E3%81%99%E3%82%8B)

では次にトレイト実装について見てみましょう。こちらは少々複雑です。
2行目が大まかな定義ですね。細かい定義は以下です。

> [!NOTE] 定義
> `impl<P1..=Pn> Trait<T1..=Tn> for T0` が与えられたとき、この `impl` が有効であるのは、以下のうち少なくとも1つが成り立つ場合のみである：
>
> - `Trait` がローカルトレイト（local trait）である
> - 以下のすべてを満たす：
>   - `T0..=Tn` の型のうち、少なくとも1つがローカル型（local type）でなければならない。そのような最初の型を `Ti` とする。
>   - カバーされていない（uncovered）型パラメータ `P1..=Pn` が `T0..Ti`（`Ti` を除く）に現れない。
>
> ※ カバーされているとは型コンストラクタ (fundamental型を除く)に包まれている状態のことを指す。
>
> コヒーレンスの観点では、`fundamental` 型(基礎型)は特別に扱われます。例を挙げると、`Box<T>` における `T` はカバーされているとは見なされず、`Box<LocalType>` はローカル型と見なされます。
>
> _出典: [Trait implementation coherence - The Rust Reference](https://doc.rust-lang.org/reference/items/implementations.html#trait-implementation-coherence) / [RFC 2451: Re-rebalancing Coherence](https://rust-lang.github.io/rfcs/2451-re-rebalancing-coherence.html)_

何点か例を見てみましょう。

```rust
use std::ops::Add;
struct LocalType;

impl<T> Add<LocalType> for T { ... } // Error
impl<T> Add<LocalType> for Vec<T> { ... } // Ok
```

一つ目のトレイト実装については T1 の LocalType が最初のローカル型 (Ti) だが、手前の T0 に uncoveredな型パラメータ T が現れているため, 孤児規則に違反します。
二つ目のトレイト実装については一見ダメそうに見えます。 T0 に T が現れているからです。ですが、Vec（fundamental でない型コンストラクタ）に包まれて covered になっているため、孤児規則には違反しません。

次の例を見てみましょう。

```rust
impl<T> Add<LocalType> for Box<T> { ... } // Error
impl<T> Add<T> for Box<LocalType> { ... } // Ok

impl<T> Add<T> for Vec<LocalType> { ... } // Error
```

一つ目のトレイト実装では、Box は fundamental 型(`&T`, `&mut T`, `Box<T>`, `Pin<P>`) なので、T は covered とは見なされないため、孤児規則について違反します。
同様に二つ目では、Box は fundamental なので、`Box<LocalType>` はローカル型と見なされるため (Ti = T0), 違反しません。
また、三つ目のトレイト実装では、fundamental 型ではないVecでは`Vec<LocalType>` はローカル型にならないため、違反するのが示されています。

### ニュータイプパターン

ニュータイプパターンではある型を型コンストラクタであるタプル構造体で包むことによって名目上のローカル型を作成する方法です。[型エイリアス](https://doc.rust-lang.org/reference/items/type-aliases.html)とは違い、独立した型になります。自クレートでT0などに書けば孤児規則のローカル型(Ti)の条件を満たせるため、外部トレイトを実装できます

```rust
struct Wrapper(Vec<String>);
impl fmt::Display for Wrapper { ... }
```

ニュータイプパターンのタプル構造体は通常のトレイト実装や固有メソッドは引き継がれませんが、[自動トレイト](https://doc.rust-lang.org/reference/special-types-and-traits.html#auto-traits) (Send, Syncなど) は自動で伝播します[^repr]。
また、タプル構造体で包んだとしても、自クレートではローカル型であるとみなされる一方、fundamental 型ではないので、下流クレートからは外部型として扱われます。

## おわりに

第二回TRPL勉強会の際にそれぞれのブログ担当章を決めたのですが、その際に「一番難しそうだから19章にしよ」と安直に考えた結果、普通に終わりませんでした。19章を読んでその内容をサラッと理解することはそこまで難しくはないのですが、しっかり理解するとなるとreference, rfcなどを見る必要に迫られるのでとても時間がかかりました。しばらくはRustを触っているんじゃないかなと思います。いや飽き性なのですぐ別なこと(Haskellとか)するかもしれません。また次の記事も読んで頂けると嬉しいです。

## 参照

- [Qualified paths - The Rust Reference](https://doc.rust-lang.org/reference/paths.html#qualified-paths)
- [Trait implementation coherence - The Rust Reference](https://doc.rust-lang.org/reference/items/implementations.html#trait-implementation-coherence)
- [Type aliases - The Rust Reference](https://doc.rust-lang.org/reference/items/type-aliases.html)
- [Auto traits - The Rust Reference](https://doc.rust-lang.org/reference/special-types-and-traits.html#auto-traits)
- [The transparent representation - The Rust Reference](https://doc.rust-lang.org/reference/type-layout.html#the-transparent-representation)
- [Overlap checks - rustc-dev-guide](https://rustc-dev-guide.rust-lang.org/coherence.html#overlap-checks)
- [RFC 2451: Re-rebalancing Coherence](https://rust-lang.github.io/rfcs/2451-re-rebalancing-coherence.html)
- [トレイトを型に実装する - The Rust Programming Language 日本語版](https://doc.rust-jp.rs/book-ja/ch10-02-traits.html#%E3%83%88%E3%83%AC%E3%82%A4%E3%83%88%E3%82%92%E5%9E%8B%E3%81%AB%E5%AE%9F%E8%A3%85%E3%81%99%E3%82%8B)

[^chapter]: 日本語版（book-ja）では19章、英語版の最新構成では20章に対応しています。

[^blanket]: 上流クレートが将来 `impl<T> Error for T` のような blanket impl を追加しない一般的な前提での説明です。

[^intercrate]: 本来は `intercrate mode` についても記述すべきですが、本記事では割愛します。

[^repr]: 実行時コストが通常増えないことと、内部型とメモリレイアウト・ABI が一致する保証はどうやら別らしいのでFFI 等で同一性を保証したい場合は別途 `#[repr(transparent)]` が必要です。
