// miniprogram/pages/math/math.js
Page({
  /**
   * 页面的初始数据
   */
  data: {
    questions: [],
    answers: [],
    myans: [],
    showAnswers: false,
    showResult: false,
    score: 0,
    accuracy: 0,
    completedCount: 0,
    timeSpent: 0,
    startTime: 0,
    timer: null
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    this.generateQuestions();
    this.startTimer();
  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload: function () {
    this.stopTimer();
  },

  /**
   * 生成题目
   */
  generateQuestions: function() {
    const op = ['+', '-', '×']
    var questions = []
    var answers = []
    
    // 生成20道题（比原来的100道少，更友好）
    for(var i = 0; i < 20; i++){
      var a = Math.floor(Math.random() * 100)
      var b = Math.floor(Math.random() * 100)
      var o = Math.floor(Math.random() * 3)
      
      // 确保减法结果不为负数
      if(o == 1 && a < b){
        var t = a;
        a = b;
        b = t;
      }
      
      // 使用更友好的乘号显示
      const opSymbol = op[o];
      const displayOp = opSymbol === '×' ? '×' : opSymbol;
      
      questions.push(a + ' ' + displayOp + ' ' + b)
      
      var ans = 0
      switch(op[o]){
        case '+': ans = a + b; break;
        case '-': ans = a - b; break;
        case '×': ans = a * b; break;
      }
      answers.push(ans)
    }
    
    this.setData({
      questions: questions,
      answers: answers,
      myans: [],
      showAnswers: false,
      showResult: false,
      score: 0,
      accuracy: 0,
      completedCount: 0
    });
    
    this.updateStats();
  },

  /**
   * 开始计时器
   */
  startTimer: function() {
    this.setData({ startTime: Date.now() });
    
    this.data.timer = setInterval(() => {
      const timeSpent = Math.floor((Date.now() - this.data.startTime) / 1000);
      this.setData({ timeSpent: timeSpent });
    }, 1000);
  },

  /**
   * 停止计时器
   */
  stopTimer: function() {
    if (this.data.timer) {
      clearInterval(this.data.timer);
      this.data.timer = null;
    }
  },

  /**
   * 更新统计信息
   */
  updateStats: function() {
    const { myans, questions } = this.data;
    let completedCount = 0;
    
    // 计算已完成题目数量
    for (let i = 0; i < questions.length; i++) {
      if (myans[i] !== undefined && myans[i] !== '') {
        completedCount++;
      }
    }
    
    this.setData({ completedCount: completedCount });
  },

  /**
   * 答案输入事件
   */
  onAnswerInput: function(e) {
    const index = e.currentTarget.dataset.index;
    const value = e.detail.value;
    
    // 更新答案
    const myans = this.data.myans;
    myans[index] = value;
    
    this.setData({ myans: myans }, () => {
      this.updateStats();
    });
  },

  /**
   * 提交答案
   */
  onSubmit: function() {
    const { questions, answers, myans } = this.data;
    let score = 0;
    
    // 计算分数
    for (let i = 0; i < questions.length; i++) {
      if (myans[i] !== undefined && parseInt(myans[i]) === answers[i]) {
        score++;
      }
    }
    
    const accuracy = questions.length > 0 ? Math.round((score / questions.length) * 100) : 0;
    
    this.setData({
      score: score,
      accuracy: accuracy,
      showResult: true
    });
    
    this.stopTimer();
  },

  /**
   * 查看答案
   */
  onCheckAnswers: function() {
    this.setData({ showAnswers: true });
  },

  /**
   * 重新开始
   */
  onRestart: function() {
    this.generateQuestions();
    this.setData({ 
      startTime: Date.now(),
      timeSpent: 0
    });
    this.startTimer();
  },

  /**
   * 关闭结果弹窗
   */
  onCloseResult: function() {
    this.setData({ showResult: false });
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady: function () {

  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function () {

  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide: function () {

  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh: function () {

  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom: function () {

  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {
    return {
      title: '数学测试',
      path: '/pages/math/math'
    }
  }
})
